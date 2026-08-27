const Document = require("../models/document");

const createDocument = async (req, res) => {
  try {
    const { documentName, documentType } = req.body;

    const fileUrl = req.file
      ? `/uploads/${req.file.filename}`
      : null;

    const fileSize = req.file
      ? req.file.size
      : null;

    if (!documentName || !documentType || !fileUrl) {
      return res.status(400).json({
        message: "Please provide all document details",
      });
    }

    const document = await Document.create({
      user: req.user,
      documentName,
      documentType,
      fileUrl,
      fileSize,
    });

    res.status(201).json({
      message: "Document created successfully",
      document,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

const getMyDocuments = async (req, res) => {
  try {
    const documents = await Document.find({
      user: req.user,
    });

    res.status(200).json({
      documents,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

const deleteDocument = async (req, res) => {
  try {
    const document = await Document.findOneAndDelete({
      _id: req.params.id,
      user: req.user,
    });

    if (!document) {
      return res.status(404).json({
        message: "Document not found",
      });
    }

    res.status(200).json({
      message: "Document deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

const updateDocument = async (req, res) => {
  try {
    const { documentName, documentType, fileUrl } = req.body;

    const document = await Document.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user,
      },
      {
        documentName,
        documentType,
        fileUrl,
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!document) {
      return res.status(404).json({
        message: "Document not found",
      });
    }

    res.status(200).json({
      message: "Document updated successfully",
      document,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

module.exports = { createDocument, getMyDocuments, deleteDocument, updateDocument };