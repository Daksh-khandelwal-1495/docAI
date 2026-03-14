const fs = require('fs');
const path = require('path');
const pdfParse = require('pdf-parse');

/**
 * Extract text content from a PDF file
 */
async function extractTextFromPDF(filePath) {
  try {
    const dataBuffer = fs.readFileSync(filePath);
    const data = await pdfParse(dataBuffer);
    return data.text;
  } catch (error) {
    throw new Error(`Failed to extract text from PDF: ${error.message}`);
  }
}

/**
 * Split text into chunks with overlap
 * This helps maintain context across chunks
 */
function chunkText(text, chunkSize = 1000, overlap = 200) {
  const chunks = [];
  
  // Clean and normalize text
  const cleanedText = text
    .replace(/\s+/g, ' ')  // Replace multiple spaces with single space
    .replace(/\n+/g, '\n') // Replace multiple newlines with single newline
    .trim();

  // If text is smaller than chunk size, return as single chunk
  if (cleanedText.length <= chunkSize) {
    return [cleanedText];
  }

  let startIndex = 0;
  
  while (startIndex < cleanedText.length) {
    let endIndex = startIndex + chunkSize;

    // If not the last chunk, try to break at sentence or word boundary
    if (endIndex < cleanedText.length) {
      // Look for sentence endings
      const sentenceEnd = cleanedText.lastIndexOf('. ', endIndex);
      const questionEnd = cleanedText.lastIndexOf('? ', endIndex);
      const exclamationEnd = cleanedText.lastIndexOf('! ', endIndex);
      
      const breakPoint = Math.max(sentenceEnd, questionEnd, exclamationEnd);
      
      // If found a sentence boundary within reasonable range, use it
      if (breakPoint > startIndex + chunkSize * 0.7) {
        endIndex = breakPoint + 1;
      } else {
        // Otherwise, break at word boundary
        const lastSpace = cleanedText.lastIndexOf(' ', endIndex);
        if (lastSpace > startIndex) {
          endIndex = lastSpace;
        }
      }
    }

    const chunk = cleanedText.substring(startIndex, endIndex).trim();
    if (chunk.length > 0) {
      chunks.push(chunk);
    }

    // Move start index with overlap
    startIndex = endIndex - overlap;
  }

  return chunks;
}

/**
 * Get metadata from PDF (optional - for future enhancement)
 */
async function getPDFMetadata(filePath) {
  try {
    const dataBuffer = fs.readFileSync(filePath);
    const data = await pdfParse(dataBuffer);
    return {
      pages: data.numpages,
      info: data.info
    };
  } catch (error) {
    return null;
  }
}

module.exports = {
  extractTextFromPDF,
  chunkText,
  getPDFMetadata
};
