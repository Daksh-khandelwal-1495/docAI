# 📄 DocAI Platform

> An intelligent document Q&A platform that lets users upload PDFs and ask questions using AI

## 🎯 Project Goals

- Learn and implement version control via terminal
- Understand design structure and architecture of AI systems
- Build a production-ready document intelligence platform

## 🏗️ Architecture Overview

This platform uses a **RAG (Retrieval Augmented Generation)** architecture:

1. **Document Upload** → PDF files uploaded via web interface
2. **Text Extraction** → Extract text content from PDFs using pdf-parse
3. **Text Chunking** → Split documents into manageable chunks (1000 chars with 200 char overlap)
4. **Embedding Generation** → Convert chunks to vector embeddings using OpenAI API
5. **Vector Storage** → Store embeddings in-memory (can upgrade to Pinecone/Weaviate)
6. **Semantic Search** → When user asks a question, find most relevant chunks via cosine similarity
7. **Answer Generation** → LLM generates answer based on retrieved context

## 🛠️ Tech Stack

- **Backend**: Node.js + Express
- **PDF Processing**: pdf-parse
- **Vector Embeddings**: OpenAI Embeddings API (text-embedding-3-small)
- **LLM**: OpenAI GPT-4o-mini
- **Frontend**: Vanilla JavaScript + HTML/CSS
- **Storage**: In-memory (expandable to vector databases)

## 📁 Project Structure

```
docAI/
├── index.js                 # Main server entry point
├── package.json             # Dependencies
├── .env                     # Environment variables (create from .env.example)
├── uploads/                 # Uploaded PDF storage
├── src/
│   ├── routes/
│   │   ├── uploadRoutes.js  # Document upload endpoints
│   │   └── queryRoutes.js   # Question answering endpoints
│   └── services/
│       ├── pdfService.js    # PDF extraction & chunking
│       ├── embeddingService.js  # Vector embeddings & search
│       └── openaiService.js # LLM integration
└── public/
    ├── index.html           # Frontend UI
    ├── styles.css           # Styling
    └── app.js               # Frontend logic

```

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or higher)
- OpenAI API key ([Get one here](https://platform.openai.com/api-keys))

### Installation

1. **Clone and navigate to the project**
   ```bash
   cd docAI
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   # Copy the example env file
   cp .env.example .env
   
   # Edit .env and add your OpenAI API key
   # OPENAI_API_KEY=sk-your-key-here
   ```

4. **Start the server**
   ```bash
   npm start
   # Or for development with auto-reload:
   npm run dev
   ```

5. **Open your browser**
   ```
   http://localhost:3000
   ```

## 📖 How to Use

1. **Upload a PDF**: Click the upload area or drag & drop a PDF file
2. **Wait for Processing**: The system extracts text, creates chunks, and generates embeddings
3. **Ask Questions**: Type your question in the chat interface
4. **Get AI Answers**: The system retrieves relevant content and generates accurate answers

## 🔍 How It Works (RAG Pipeline)

### Step 1: Document Processing
```
PDF Upload → Text Extraction → Chunking → Embedding Generation → Vector Storage
```

### Step 2: Question Answering
```
User Question → Query Embedding → Similarity Search → Retrieve Top K Chunks → Generate Answer
```

### Key Concepts:

- **Text Chunking**: Documents are split into ~1000 character chunks with 200 character overlap to maintain context
- **Embeddings**: Text converted to 1536-dimensional vectors that capture semantic meaning
- **Cosine Similarity**: Measures how similar the question is to each document chunk
- **Context Injection**: Most relevant chunks are provided to the LLM as context for accurate answers

## 🔑 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `OPENAI_API_KEY` | Your OpenAI API key | Required |
| `PORT` | Server port | 3000 |
| `MAX_FILE_SIZE` | Max upload size in bytes | 10485760 (10MB) |

## 🎨 Features

- ✅ PDF upload with drag & drop
- ✅ Automatic text extraction
- ✅ Intelligent text chunking with overlap
- ✅ Vector embeddings for semantic search
- ✅ RAG-based question answering
- ✅ Source attribution (shows which chunks were used)
- ✅ Beautiful, responsive UI
- ✅ Real-time processing feedback

## 🔮 Future Enhancements

- [ ] Support for multiple file formats (DOCX, TXT, etc.)
- [ ] Persistent storage with vector database (Pinecone/Weaviate)
- [ ] User authentication and document management
- [ ] Document summarization
- [ ] Chat history persistence
- [ ] Batch document uploads
- [ ] Export conversations
- [ ] Multiple LLM provider support
- [ ] Local embedding models option

## 📚 Learning Resources

- [RAG Pattern](https://www.pinecone.io/learn/retrieval-augmented-generation/)
- [Vector Embeddings](https://platform.openai.com/docs/guides/embeddings)
- [OpenAI API Docs](https://platform.openai.com/docs)
- [Semantic Search](https://en.wikipedia.org/wiki/Semantic_search)

## 🤝 Contributing

This is a learning project! Feel free to experiment, break things, and improve them.

## 📝 License

MIT 
