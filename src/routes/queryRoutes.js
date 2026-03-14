const express = require('express');
const embeddingService = require('../services/embeddingService');
const openaiService = require('../services/openaiService');

const router = express.Router();

// Ask a question about uploaded documents
router.post('/', async (req, res) => {
  try {
    const { question, documentId, topK = 5 } = req.body;

    if (!question) {
      return res.status(400).json({ error: 'Question is required' });
    }

    console.log(`❓ Question: ${question}`);

    // Get relevant chunks using semantic search
    const relevantChunks = await embeddingService.searchSimilarChunks(question, documentId, topK);

    if (relevantChunks.length === 0) {
      return res.json({
        answer: 'I could not find any relevant information in the uploaded documents to answer your question.',
        sources: []
      });
    }

    // Build context from relevant chunks
    const context = relevantChunks
      .map((chunk, idx) => `[${idx + 1}] ${chunk.text}`)
      .join('\n\n');

    console.log(`📚 Retrieved ${relevantChunks.length} relevant chunks`);

    // Generate answer using OpenAI
    const answer = await openaiService.generateAnswer(question, context);

    // Prepare sources
    const sources = relevantChunks.map((chunk, idx) => ({
      index: idx + 1,
      documentName: chunk.metadata.fileName,
      relevanceScore: chunk.score.toFixed(4),
      preview: chunk.text.substring(0, 150) + '...'
    }));

    res.json({
      answer,
      sources,
      chunksUsed: relevantChunks.length
    });

  } catch (error) {
    console.error('Query error:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
