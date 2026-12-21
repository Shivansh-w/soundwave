const express = require("express");
const authMiddleware = require("../middlewares/auth.middleware");
const { aiHealthPing } = require("../controllers/ai.controller");

const router = express.Router();

router.post("/chat", authMiddleware.authenticate, aiHealthPing);

module.exports = router;
