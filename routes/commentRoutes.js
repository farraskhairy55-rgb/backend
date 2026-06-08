const express = require("express");

const router = express.Router();

const commentController = require(
  "../controllers/commentController"
);

const verifyToken = require(
  "../middleware/authMiddleware"
);

// GET komentar berdasarkan laporan
router.get(
  "/:laporan_id",
  commentController.getComments
);

// TAMBAH komentar
router.post(
  "/",
  verifyToken,
  commentController.createComment
);

module.exports = router;