const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const sessionModel = require("../models/session.model");

const isProd = process.env.NODE_ENV === "production";
const ACCESS_TTL = 15 * 60 * 1000;
const REFRESH_TTL = 7 * 24 * 60 * 60 * 1000;
const GOOGLE_SIGNUP_TTL = 10 * 60 * 1000;

const accessCookieOptions = {
  httpOnly: true,
  secure: isProd,
  maxAge: ACCESS_TTL,
  sameSite: isProd ? "None" : "Lax",
  path: "/api",
};
const refreshCookieOptions = {
  httpOnly: true,
  secure: isProd,
  maxAge: REFRESH_TTL,
  sameSite: isProd ? "None" : "Lax",
  path: "/api/auth",
};
const googleSignupCookieBase = {
  httpOnly: true,
  secure: isProd,
  sameSite: isProd ? "None" : "Lax",
  path: "/api/auth/google/complete",
};
const googleSignupCookieOptions = {
  ...googleSignupCookieBase,
  maxAge: GOOGLE_SIGNUP_TTL,
};

function signAccessToken(user) {
  return jwt.sign(
    {
      userId: user._id,
      role: user.role,
    },
    process.env.JWT_SECRET,
    { expiresIn: "15m" },
  );
}

function signGoogleSignupToken({ googleId, email }) {
  return jwt.sign(
    {
      googleId,
      email,
      purpose: "google_signup",
    },
    process.env.JWT_SIGNUP_SECRET,
    { expiresIn: "10m" },
  );
}

function hashToken(rawToken) {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

async function createSessionAndTokens(user, res) {
  const rawRefreshToken = crypto.randomBytes(32).toString("hex");
  const refreshTokenHash = hashToken(rawRefreshToken);

  await sessionModel.create({
    userId: user._id,
    tokenHash: refreshTokenHash,
    expiresAt: new Date(Date.now() + REFRESH_TTL),
  });

  res.cookie("refresh", rawRefreshToken, refreshCookieOptions);
  res.cookie("access", signAccessToken(user), accessCookieOptions);
}

module.exports = {
  refreshCookieOptions,
  accessCookieOptions,
  googleSignupCookieBase,
  googleSignupCookieOptions,
  REFRESH_TTL,
  signAccessToken,
  signGoogleSignupToken,
  hashToken,
  createSessionAndTokens,
};
