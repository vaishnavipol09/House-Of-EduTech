const express = require("express");

const router = express.Router();

const authMiddleware = require("../middlewares/authMiddleware");

const { generateSummary,} = require("../controllers/aiController");

router.post( "/summary", authMiddleware, generateSummary );

module.exports = router;