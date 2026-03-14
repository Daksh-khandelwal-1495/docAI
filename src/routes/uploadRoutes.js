const express = require('express');
const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const pdfService = require('../services/pdfService');
const embeddingService = require('../services/embeddingService');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'));
    }
  }
});

// Upload and process document
router.post('/', upload.single('document'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const filePath = req.file.path;
    const documentId = req.file.filename.split('.')[0];

    console.log(`📄 Processing document: ${req.file.originalname}`);

    // Extract text from PDF
    const text = await pdfService.extractTextFromPDF(filePath);
    
    if (!text || text.trim().length === 0) {
      return res.status(400).json({ error: 'Could not extract text from PDF' });
    }

    // Chunk the text
    const chunks = pdfService.chunkText(text);
    console.log(`📝 Created ${chunks.length} chunks from document`);

    // Generate embeddings and store
    await embeddingService.processAndStoreDocument(documentId, chunks, req.file.originalname);

    res.json({
      success: true,
      documentId,
      fileName: req.file.originalname,
      chunksCreated: chunks.length,
      message: 'Document processed successfully. You can now ask questions about it!'
    });

  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get all uploaded documents
router.get('/documents', (req, res) => {
  const documents = embeddingService.getAllDocuments();
  res.json({ documents });
});

module.exports = router;
