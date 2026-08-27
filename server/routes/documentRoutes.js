const {
  createDocument,
  getMyDocuments,
  deleteDocument,
  updateDocument
} = require("../controllers/documentController");
const express = require("express");
const protect = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

router.post("/", protect, upload.single("document"), createDocument);
router.get("/", protect, getMyDocuments);
router.put("/:id", protect, updateDocument);
router.delete("/:id", protect, deleteDocument);

module.exports = router;