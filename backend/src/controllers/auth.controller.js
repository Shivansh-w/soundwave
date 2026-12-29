const userModel = require("../models/user.model");
const sessionModel = require("../models/session.model");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const { OAuth2Client } = require("google-auth-library");
const {
  refreshCookieOptions,
  accessCookieOptions,
  googleSignupCookieBase,
  googleSignupCookieOptions,
  REFRESH_TTL,
  signAccessToken,
  signGoogleSignupToken,
  hashToken,
  createSessionAndTokens,
} = require("../utils/authTokens");
const bcrypt = require("bcryptjs");

let googleClient = null;
function getGoogleClient() {
  if (!googleClient) {
    googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
  }
  return googleClient;
}

function toPublicUser(user) {
  return {
    id: user._id,
    username: user.username,
    email: user.email,
    role: user.role,
  };
}

async function getCurrentUser(req, res) {
  try {
    const user = await userModel.findById(req.user.userId);
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }
    return res.status(200).json({ user });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal server error" });
  }
}

async function registerUser(req, res) {
  const { username, email, password, role = "user" } = req.body ?? {};

  if (
    typeof username !== "string" ||
    !username.trim() ||
    typeof email !== "string" ||
    !email.trim() ||
    typeof password !== "string" ||
    !password
  ) {
    return res
      .status(400)
      .json({ message: "Username, email, and password are required" });
  }

  if (role !== "user" && role !== "artist") {
    return res
      .status(400)
      .json({ message: "Role must be either 'user' or 'artist'" });
  }

  const normalizedUsername = username.trim().toLowerCase();
  const normalizedEmail = email.trim().toLowerCase();

  const isUserAlredyExists = await userModel.findOne({
    $or: [{ username: normalizedUsername }, { email: normalizedEmail }],
  });

  if (isUserAlredyExists) {
    return res.status(409).json({ message: "User already exists" });
  }

  const hash = await bcrypt.hash(password, 10);

  const user = await userModel.create({
    username: normalizedUsername,
    email: normalizedEmail,
    password: hash,
    role,
  });

  await createSessionAndTokens(user, res);

  res.status(201).json({
    message: "User registered successfully",
    user: toPublicUser(user),
  });
}

async function loginUser(req, res) {
  const { email, username, password } = req.body ?? {};
  const user = await userModel.findOne({
    $or: [{ email }, { username }],
  });

  if (!user) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  if (!user.password) {
    return res.status(400).json({
      message: "This account uses Google Sign-In. Please continue with Google.",
    });
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  await createSessionAndTokens(user, res);

  res.status(200).json({
    message: "User logged in successfully",
    user: toPublicUser(user),
  });
}

async function googleAuth(req, res) {
  try {
    const credential = req.body?.credential;
    if (typeof credential !== "string" || !credential.trim()) {
      return res
        .status(400)
        .json({ message: "Google credential is required." });
    }

    if (!process.env.GOOGLE_CLIENT_ID) {
      console.error("Missing GOOGLE_CLIENT_ID environment variable");
      return res
        .status(500)
        .json({ message: "Google authentication is not configured." });
    }

    let ticket;
    try {
      ticket = await getGoogleClient().verifyIdToken({
        idToken: credential,
        audience: process.env.GOOGLE_CLIENT_ID,
      });
    } catch {
      return res.status(401).json({ message: "Invalid Google credential." });
    }

    const payload = ticket.getPayload();
    if (!payload?.sub || !payload?.email) {
      return res.status(401).json({ message: "Invalid Google credential." });
    }

    const email = payload.email.trim().toLowerCase();

    // Query 1: Returning Google user
    const returningUser = await userModel.findOne({ googleId: payload.sub });
    if (returningUser) {
      await createSessionAndTokens(returningUser, res);
      return res.status(200).json({
        status: "AUTHENTICATED",
        user: toPublicUser(returningUser),
      });
    }

    // Query 2: Existing account matching verified Google-hosted email
    const existingUser = await userModel.findOne({ email });
    if (existingUser) {
      const isGoogleHosted =
        email.endsWith("@gmail.com") || Boolean(payload.hd);
      if (!payload.email_verified || !isGoogleHosted) {
        return res.status(409).json({
          message:
            "An account with this email already exists. Please log in with your password.",
        });
      }

      if (existingUser.googleId && existingUser.googleId !== payload.sub) {
        return res.status(409).json({
          message:
            "This email is already linked to a different Google account.",
        });
      }

      existingUser.googleId = payload.sub;
      try {
        await existingUser.save();
      } catch (err) {
        if (err?.code === 11000) {
          return res.status(409).json({
            message:
              "An account with this Google profile already exists. Please sign in.",
          });
        }
        throw err;
      }

      await createSessionAndTokens(existingUser, res);
      return res.status(200).json({
        status: "AUTHENTICATED",
        user: toPublicUser(existingUser),
      });
    }

    // Brand-new user: defer DB creation until setup completes
    if (payload.email_verified !== true) {
      return res.status(403).json({
        message: "Your Google email must be verified to create an account.",
      });
    }

    const signupToken = signGoogleSignupToken({
      googleId: payload.sub,
      email,
    });
    res.cookie("google_signup", signupToken, googleSignupCookieOptions);

    return res.status(200).json({ status: "NEEDS_SETUP" });
  } catch (error) {
    console.error("Google auth error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
}

async function completeGoogleSignup(req, res) {
  try {
    const signupToken = req.cookies?.google_signup;
    if (!signupToken) {
      return res.status(401).json({
        message: "Signup session expired. Please continue with Google again.",
      });
    }

    let decoded;
    try {
      decoded = jwt.verify(signupToken, process.env.JWT_SIGNUP_SECRET);
    } catch {
      return res.status(401).json({
        message: "Signup session expired. Please continue with Google again.",
      });
    }

    if (
      !decoded ||
      decoded.purpose !== "google_signup" ||
      typeof decoded.googleId !== "string" ||
      typeof decoded.email !== "string"
    ) {
      return res.status(401).json({
        message: "Signup session expired. Please continue with Google again.",
      });
    }

    const rawUsername = req.body?.username;
    const role = req.body?.role;
    const username =
      typeof rawUsername === "string" ? rawUsername.trim().toLowerCase() : "";

    if (!username) {
      return res.status(400).json({ message: "Username is required." });
    }

    if (role !== "user" && role !== "artist") {
      return res
        .status(400)
        .json({ message: "Role must be either 'user' or 'artist'." });
    }

    let user;
    try {
      user = await userModel.create({
        username,
        email: decoded.email,
        role,
        googleId: decoded.googleId,
      });
    } catch (err) {
      if (err?.code === 11000) {
        const isUsernameDup = Boolean(
          err.keyPattern?.username || err.keyValue?.username,
        );
        return res.status(409).json({
          message: isUsernameDup
            ? "Username is already taken. Please choose another."
            : "An account with this Google profile already exists. Please sign in.",
        });
      }
      throw err;
    }

    res.clearCookie("google_signup", googleSignupCookieBase);
    await createSessionAndTokens(user, res);

    return res.status(201).json({
      status: "AUTHENTICATED",
      user: toPublicUser(user),
    });
  } catch (error) {
    console.error("Complete Google signup error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
}

async function logoutUser(req, res) {
  try {
    const rawRefreshToken = req.cookies?.refresh;
    if (rawRefreshToken) {
      await sessionModel.deleteOne({ tokenHash: hashToken(rawRefreshToken) });
    }
    res.clearCookie("refresh", refreshCookieOptions);
    res.clearCookie("access", accessCookieOptions);
    return res.status(200).json({ message: "Logged out successfully" });
  } catch (error) {
    return res.status(500).json({ message: "Logout failed" });
  }
}

async function refreshToken(req, res) {
  try {
    const refreshToken = req.cookies.refresh;
    if (!refreshToken) {
      return res.status(401).json({ message: "Refresh token missing!" });
    }

    const incomingHash = hashToken(refreshToken);
    const newRefreshToken = crypto.randomBytes(32).toString("hex");
    const newRefreshTokenHash = hashToken(newRefreshToken);
    const session = await sessionModel.findOneAndUpdate(
      { tokenHash: incomingHash, expiresAt: { $gt: new Date() } },
      {
        $set: {
          tokenHash: newRefreshTokenHash,
          expiresAt: new Date(Date.now() + REFRESH_TTL),
        },
      },
      { returnDocument: "after" },
    );

    if (!session) {
      res.clearCookie("refresh", refreshCookieOptions);
      res.clearCookie("access", accessCookieOptions);
      return res
        .status(401)
        .json({ message: "Invalid token or session expired!" });
    }

    const user = await userModel.findById(session.userId);

    if (!user) {
      await sessionModel.deleteOne({ _id: session._id });
      res.clearCookie("refresh", refreshCookieOptions);
      res.clearCookie("access", accessCookieOptions);
      return res.status(404).json({ message: "User no longer exists" });
    }

    res.cookie("refresh", newRefreshToken, refreshCookieOptions);
    res.cookie("access", signAccessToken(user), accessCookieOptions);

    return res.status(200).json({ message: "Session refreshed successfully" });
  } catch (error) {
    return res.status(500).json({ message: "Could not refresh session" });
  }
}

module.exports = {
  registerUser,
  loginUser,
  logoutUser,
  refreshToken,
  getCurrentUser,
  googleAuth,
  completeGoogleSignup,
};
