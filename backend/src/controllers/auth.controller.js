const userModel = require("../models/user.model");
const sessionModel = require("../models/session.model");
const crypto = require("crypto");
const {
  refreshCookieOptions,
  accessCookieOptions,
  REFRESH_TTL,
  signAccessToken,
  hashToken,
  createSessionAndTokens,
} = require("../utils/authTokens");
const bcrypt = require("bcryptjs");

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
  const { username, email, password, role = "user" } = req.body;

  const isUserAlredyExists = await userModel.findOne({
    $or: [{ username }, { email }],
  });

  if (isUserAlredyExists) {
    return res.status(409).json({ message: "User already exists" });
  }

  const hash = await bcrypt.hash(password, 10);

  const user = await userModel.create({
    username,
    email,
    password: hash,
    role,
  });

  await createSessionAndTokens(user, res);

  res.status(201).json({
    message: "User registered successfully",
    user: {
      id: user._id,
      username: user.username,
      email: user.email,
      role: user.role,
    },
  });
}

async function loginUser(req, res) {
  const { email, username, password } = req.body;
  const user = await userModel.findOne({
    $or: [{ email }, { username }],
  });

  if (!user) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  await createSessionAndTokens(user, res);

  res.status(200).json({
    message: "User logged in successfully",
    user: {
      id: user._id,
      username: user.username,
      email: user.email,
      role: user.role,
    },
  });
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
};
