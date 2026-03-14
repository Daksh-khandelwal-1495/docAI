// API Base URL
const API_BASE = 'http://localhost:3000/api';

// DOM Elements
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const uploadStatus = document.getElementById('uploadStatus');
const documentsContainer = document.getElementById('documentsContainer');
const messagesContainer = document.getElementById('messagesContainer');
const questionInput = document.getElementById('questionInput');
const askButton = document.getElementById('askButton');

// State
let currentDocumentId = null;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  setupEventListeners();
  loadDocuments();
});

// Event Listeners
function setupEventListeners() {
  // Upload area click
  uploadArea.addEventListener('click', () => fileInput.click());
  
  // File input change
  fileInput.addEventListener('change', handleFileSelect);
  
  // Drag and drop
  uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.classList.add('dragging');
  });
  
  uploadArea.addEventListener('dragleave', () => {
    uploadArea.classList.remove('dragging');
  });
  
  uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.classList.remove('dragging');
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileUpload(files[0]);
    }
  });
  
  // Ask question
  askButton.addEventListener('click', handleAskQuestion);
  questionInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !askButton.disabled) {
      handleAskQuestion();
    }
  });
}

// Handle file selection
function handleFileSelect(e) {
  const file = e.target.files[0];
  if (file) {
    handleFileUpload(file);
  }
}

// Upload file
async function handleFileUpload(file) {
  if (!file.type === 'application/pdf') {
    showStatus('Please upload a PDF file', 'error');
    return;
  }
  
  if (file.size > 10 * 1024 * 1024) {
    showStatus('File size exceeds 10MB limit', 'error');
    return;
  }
  
  const formData = new FormData();
  formData.append('document', file);
  
  showStatus(`Uploading ${file.name}...`, 'loading');
  
  try {
    const response = await fetch(`${API_BASE}/upload`, {
      method: 'POST',
      body: formData
    });
    
    const data = await response.json();
    
    if (response.ok) {
      showStatus(`✅ ${data.fileName} processed successfully! (${data.chunksCreated} chunks created)`, 'success');
      currentDocumentId = data.documentId;
      loadDocuments();
      enableChat();
      addSystemMessage(`Document "${data.fileName}" is ready. You can now ask questions about it!`);
    } else {
      showStatus(`Error: ${data.error}`, 'error');
    }
  } catch (error) {
    showStatus(`Upload failed: ${error.message}`, 'error');
  }
  
  fileInput.value = '';
}

// Load uploaded documents
async function loadDocuments() {
  try {
    const response = await fetch(`${API_BASE}/upload/documents`);
    const data = await response.json();
    
    if (data.documents && data.documents.length > 0) {
      displayDocuments(data.documents);
    } else {
      documentsContainer.innerHTML = '<div class="no-documents">No documents uploaded yet</div>';
    }
  } catch (error) {
    console.error('Failed to load documents:', error);
  }
}

// Display documents list
function displayDocuments(documents) {
  documentsContainer.innerHTML = documents.map(doc => `
    <div class="document-item">
      <div class="document-info">
        <div class="document-name">📄 ${doc.fileName}</div>
        <div class="document-meta">${doc.chunkCount} chunks • ${new Date(doc.uploadedAt).toLocaleString()}</div>
      </div>
    </div>
  `).join('');
}

// Handle ask question
async function handleAskQuestion() {
  const question = questionInput.value.trim();
  
  if (!question) return;
  
  // Add question to chat
  addMessage(question, 'question');
  questionInput.value = '';
  
  // Show loading
  const loadingId = addMessage('Searching documents and generating answer<span class="loading-dots"></span>', 'loading');
  
  try {
    const response = await fetch(`${API_BASE}/query`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        question,
        documentId: currentDocumentId,
        topK: 5
      })
    });
    
    const data = await response.json();
    
    // Remove loading message
    removeMessage(loadingId);
    
    if (response.ok) {
      // Add answer
      addAnswer(data.answer, data.sources);
    } else {
      addMessage(`Error: ${data.error}`, 'error');
    }
  } catch (error) {
    removeMessage(loadingId);
    addMessage(`Failed to get answer: ${error.message}`, 'error');
  }
}

// UI Helper Functions
function showStatus(message, type) {
  uploadStatus.textContent = message;
  uploadStatus.className = `status-message show ${type}`;
  
  if (type === 'success' || type === 'error') {
    setTimeout(() => {
      uploadStatus.classList.remove('show');
    }, 5000);
  }
}

function enableChat() {
  questionInput.disabled = false;
  askButton.disabled = false;
}

function addSystemMessage(text) {
  addMessage(text, 'system');
}

function addMessage(text, type) {
  const messageId = `msg-${Date.now()}`;
  const messageDiv = document.createElement('div');
  messageDiv.className = `message ${type}`;
  messageDiv.id = messageId;
  
  if (type === 'question') {
    messageDiv.innerHTML = `<strong>You asked:</strong><p>${escapeHtml(text)}</p>`;
  } else if (type === 'loading') {
    messageDiv.innerHTML = `<p>${text}</p>`;
  } else {
    messageDiv.innerHTML = `<p>${text}</p>`;
  }
  
  messagesContainer.appendChild(messageDiv);
  messagesContainer.scrollTop = messagesContainer.scrollHeight;
  
  return messageId;
}

function addAnswer(answer, sources) {
  const messageDiv = document.createElement('div');
  messageDiv.className = 'message answer';
  
  let sourcesHtml = '';
  if (sources && sources.length > 0) {
    sourcesHtml = `
      <div class="sources">
        <div class="sources-title">📚 Sources (${sources.length} relevant chunks):</div>
        ${sources.map(source => `
          <div class="source-item">
            <strong>[${source.index}]</strong> ${source.documentName} (relevance: ${source.relevanceScore})
            <div style="margin-top: 5px; color: #64748b;">${escapeHtml(source.preview)}</div>
          </div>
        `).join('')}
      </div>
    `;
  }
  
  messageDiv.innerHTML = `
    <strong>Answer:</strong>
    <p>${escapeHtml(answer)}</p>
    ${sourcesHtml}
  `;
  
  messagesContainer.appendChild(messageDiv);
  messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function removeMessage(messageId) {
  const message = document.getElementById(messageId);
  if (message) {
    message.remove();
  }
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
