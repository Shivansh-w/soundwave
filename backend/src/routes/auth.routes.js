const express = require("express");
const authController = require("../controllers/auth.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const router = express.Router();

router.post("/register", authController.registerUser);
router.post("/login", authController.loginUser);
router.post("/logout", authController.logoutUser);
router.post("/refresh", authController.refreshToken);
router.post("/google", authController.googleAuth);
router.post("/google/complete", authController.completeGoogleSignup);
router.get("/me", authMiddleware.authenticate, authController.getCurrentUser);

module.exports = router;
