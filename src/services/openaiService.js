const OpenAI = require('openai');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

/**
 * Generate an answer to a question based on provided context
 * This implements the RAG (Retrieval Augmented Generation) pattern
 */
async function generateAnswer(question, context) {
  try {
    const systemPrompt = `You are a helpful AI assistant that answers questions based on provided document context.

Instructions:
- Answer the question using ONLY the information from the provided context
- Be concise and accurate
- If the context doesn't contain enough information to answer the question, say so
- Include relevant details and quotes when appropriate
- If you reference specific information, you can mention it comes from the provided documents`;

    const userPrompt = `Context from documents:
${context}

Question: ${question}

Answer:`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.3, // Lower temperature for more focused answers
      max_tokens: 1000
    });

    return response.choices[0].message.content;

  } catch (error) {
    throw new Error(`Failed to generate answer: ${error.message}`);
  }
}

/**
 * Generate a summary of a document
 */
async function generateSummary(text, maxLength = 500) {
  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are a helpful assistant that creates concise summaries of documents.'
        },
        {
          role: 'user',
          content: `Please provide a concise summary of the following text:\n\n${text.substring(0, 10000)}`
        }
      ],
      temperature: 0.5,
      max_tokens: maxLength
    });

    return response.choices[0].message.content;

  } catch (error) {
    throw new Error(`Failed to generate summary: ${error.message}`);
  }
}

module.exports = {
  generateAnswer,
  generateSummary
};
