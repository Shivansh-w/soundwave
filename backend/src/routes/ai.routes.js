const express = require("express");
const authMiddleware = require("../middlewares/auth.middleware");
const { chatWithDj } = require("../controllers/ai.controller");

const router = express.Router();

router.post("/chat", authMiddleware.authenticate, chatWithDj);

module.exports = router;
