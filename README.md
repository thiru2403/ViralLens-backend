ViralLens Backend
NestJS API for the ViralLens document-chat application.
Stack
- NestJS with Express adapter, TypeScript
- MongoDB and Mongoose
- JWT authentication and bcrypt
- PDF text extraction (pdf-parse)
- Ollama nomic-embed-text for embeddings
- Ollama llama3.2:1b for answer generation
- Cosine-similarity retrieval
Prerequisites
- Node.js 20+
- npm
- MongoDB local instance or Atlas
- Ollama installed and running
Ollama models
Install Ollama from https://ollama.com/download, then run:
ollama pull llama3.2:1b
ollama pull nomic-embed-text
ollama list
Ollama's default API URL is http://localhost:11434.
Install and configure
npm install
Create a .env file in the backend root:
PORT=4000
MONGODB_URI=mongodb://127.0.0.1:27017/virallens
JWT_SECRET=replace-with-a-long-random-secret
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_CHAT_MODEL=llama3.2:1b
OLLAMA_EMBEDDING_MODEL=nomic-embed-text
MIN_SIMILARITY=0.18
FRONTEND_URL=http://localhost:3000
Keep .env out of Git and use a strong random JWT secret.
Run
npm run start:dev
API base URL: http://localhost:4000

For production, use the build/start scripts defined in this project's package.json.
API endpoints
Method	Endpoint	Purpose
POST	/auth/register	Register
POST	/auth/login	Login and obtain access token
GET	/documents	List the authenticated user's documents
POST	/documents/upload	Upload PDF (multipart/form-data, field file)
DELETE	/documents/:id	Delete a document
POST	/chat/ask	Ask a question about uploaded documents


Protected endpoints require:
Authorization: Bearer <accessToken>
Example upload:
curl -X POST http://localhost:4000/documents/upload \
  -H "Authorization: Bearer $TOKEN" \
  -F "file=@./sample.pdf"
Example chat:
curl -X POST http://localhost:4000/chat/ask \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"question":"What is the termination notice?"}'
Verify exact DTO fields and response formats against the current controllers before publishing the API contract.
RAG processing
1. Validate and save the uploaded PDF.
2. Extract text and preserve page information.
3. Split text into chunks (approximately 1,400 characters with 180-character overlap).
4. Generate chunk vectors with nomic-embed-text.
5. Store document metadata, chunks, and vectors in MongoDB.
6. Embed the user's question and rank that user's eligible chunks using cosine similarity.
7. Send relevant excerpts to llama3.2:1b and return the answer with source metadata.
CORS
For local development, allow the frontend origin in NestJS main.ts:
app.enableCors({
  origin: ['http://localhost:3000'],
  credentials: true,
});
Use explicit trusted origins in production.
Trade-offs and limitations
- PDF extraction and embedding are synchronous during upload.
- PDFs are stored in the local uploads directory.
- Similarity ranking is performed in application memory, not Atlas Vector Search.
- OCR for scanned PDFs and layout-aware table extraction are not included.
- Prompt instructions do not guarantee protection from prompt injection or hallucinations.
- Production should add background jobs, object storage, upload quotas, timeouts, rate limits, monitoring, and automated tenant-isolation tests.
- Query and document embeddings must use the same embedding model; re-embed stored chunks when changing models.
License
Add the license required by your repository or submission