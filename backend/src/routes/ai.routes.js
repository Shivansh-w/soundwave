const express = require("express");
const authMiddleware = require("../middlewares/auth.middleware");
const { getAiChatResp } = require("../controllers/ai.controller");

const router = express.Router();

router.post("/chat", authMiddleware.authenticate, getAiChatResp);

module.exports = router;
