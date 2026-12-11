"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatService = void 0;
const common_1 = require("@nestjs/common");
const documents_service_1 = require("../documents/documents.service");
const embedding_service_1 = require("../documents/embedding.service");
function cosine(a, b) {
    let dot = 0, na = 0, nb = 0;
    for (let i = 0; i < Math.min(a.length, b.length); i++) {
        dot += a[i] * b[i];
        na += a[i] * a[i];
        nb += b[i] * b[i];
    }
    return dot / (Math.sqrt(na) * Math.sqrt(nb) || 1);
}
let ChatService = class ChatService {
    constructor(documents, embeddings) {
        this.documents = documents;
        this.embeddings = embeddings;
    }
    async ask(userId, question) {
        const totalStart = Date.now();
        const retrievalStart = Date.now();
        const { active, chunks } = await this.documents.getActiveChunks(userId);
        console.log(`[PERF] Document retrieval: ${Date.now() - retrievalStart} ms`);
        if (!active.length || !chunks.length) {
            throw new common_1.BadRequestException('Upload and process at least one PDF before asking questions');
        }
        const embeddingStart = Date.now();
        const [queryVector] = await this.embeddings.embed([question]);
        console.log(`[PERF] Query embedding: ${Date.now() - embeddingStart} ms`);
        const rankingStart = Date.now();
        const ranked = chunks
            .map(c => ({
            chunk: c,
            score: cosine(queryVector, c.embedding),
        }))
            .sort((a, b) => b.score - a.score)
            .slice(0, 4);
        const relevant = ranked.filter(x => x.score >= Number(process.env.MIN_SIMILARITY || 0.18));
        console.log(`[PERF] Ranking: ${Date.now() - rankingStart} ms`);
        if (!relevant.length) {
            return {
                answer: "I couldn't find that information in your documents.",
                sources: [],
            };
        }
        const sourceMap = new Map();
        const context = relevant.map((item, i) => {
            const doc = active.find(d => String(d._id) === String(item.chunk.documentId));
            const sourceId = `S${i + 1}`;
            sourceMap.set(sourceId, {
                sourceId,
                documentId: String(item.chunk.documentId),
                document: doc?.title || 'Document',
                version: doc?.version,
                page: item.chunk.page,
                excerpt: item.chunk.text.slice(0, 500),
                relevance: Number(item.score.toFixed(3)),
            });
            return `[${sourceId}] ${doc?.title || 'Document'}, page ${item.chunk.page}\n${item.chunk.text}`;
        }).join('\n\n');
        const answerStart = Date.now();
        const answer = await this.embeddings.answer(question, context);
        console.log(`[PERF] Ollama answer generation: ${Date.now() - answerStart} ms`);
        console.log(`[PERF] TOTAL: ${Date.now() - totalStart} ms`);
        return {
            answer,
            sources: [...sourceMap.values()],
        };
    }
};
exports.ChatService = ChatService;
exports.ChatService = ChatService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [documents_service_1.DocumentsService, embedding_service_1.EmbeddingService])
], ChatService);
//# sourceMappingURL=chat.service.js.map