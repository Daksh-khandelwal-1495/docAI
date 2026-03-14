const OpenAI = require('openai');

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

/**
 * Generate embeddings for text using OpenAI
 */
async function generateEmbedding(text) {
  try {
    const response = await openai.embeddings.create({
      model: 'text-embedding-3-small',
      input: text
    });
    return response.data[0].embedding;
  } catch (error) {
    throw new Error(`Failed to generate embedding: ${error.message}`);
  }
}

/**
 * Generate embeddings for multiple texts in batch
 */
async function generateEmbeddingsBatch(texts) {
  try {
    const response = await openai.embeddings.create({
      model: 'text-embedding-3-small',
      input: texts
    });
    return response.data.map(item => item.embedding);
  } catch (error) {
    throw new Error(`Failed to generate embeddings: ${error.message}`);
  }
}

/**
 * Calculate cosine similarity between two vectors
 */
function cosineSimilarity(vecA, vecB) {
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }

  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

// In-memory vector store
// In production, use a proper vector database like Pinecone, Weaviate, or Qdrant
const vectorStore = {
  documents: new Map(), // documentId -> document metadata
  chunks: []            // Array of { id, documentId, text, embedding, metadata }
};

/**
 * Process document chunks and store with embeddings
 */
async function processAndStoreDocument(documentId, chunks, fileName) {
  try {
    console.log(`🔄 Generating embeddings for ${chunks.length} chunks...`);
    
    // Generate embeddings in batches (OpenAI allows up to ~2000 inputs)
    const batchSize = 100;
    const allEmbeddings = [];
    
    for (let i = 0; i < chunks.length; i += batchSize) {
      const batch = chunks.slice(i, i + batchSize);
      const embeddings = await generateEmbeddingsBatch(batch);
      allEmbeddings.push(...embeddings);
    }

    // Store document metadata
    vectorStore.documents.set(documentId, {
      id: documentId,
      fileName,
      uploadedAt: new Date().toISOString(),
      chunkCount: chunks.length
    });

    // Store chunks with embeddings
    chunks.forEach((chunk, index) => {
      vectorStore.chunks.push({
        id: `${documentId}_chunk_${index}`,
        documentId,
        text: chunk,
        embedding: allEmbeddings[index],
        metadata: {
          fileName,
          chunkIndex: index,
          totalChunks: chunks.length
        }
      });
    });

    console.log(`✅ Stored ${chunks.length} chunks for document: ${fileName}`);
    
  } catch (error) {
    throw new Error(`Failed to process document: ${error.message}`);
  }
}

/**
 * Search for similar chunks using semantic search
 */
async function searchSimilarChunks(query, documentId = null, topK = 5) {
  try {
    // Generate embedding for query
    const queryEmbedding = await generateEmbedding(query);

    // Filter chunks by document if specified
    let searchChunks = vectorStore.chunks;
    if (documentId) {
      searchChunks = vectorStore.chunks.filter(chunk => chunk.documentId === documentId);
    }

    if (searchChunks.length === 0) {
      return [];
    }

    // Calculate similarity scores
    const results = searchChunks.map(chunk => ({
      ...chunk,
      score: cosineSimilarity(queryEmbedding, chunk.embedding)
    }));

    // Sort by similarity and return top K
    return results
      .sort((a, b) => b.score - a.score)
      .slice(0, topK);

  } catch (error) {
    throw new Error(`Search failed: ${error.message}`);
  }
}

/**
 * Get all uploaded documents
 */
function getAllDocuments() {
  return Array.from(vectorStore.documents.values());
}

/**
 * Clear all data (useful for testing)
 */
function clearStore() {
  vectorStore.documents.clear();
  vectorStore.chunks = [];
}

module.exports = {
  generateEmbedding,
  processAndStoreDocument,
  searchSimilarChunks,
  getAllDocuments,
  clearStore
};
