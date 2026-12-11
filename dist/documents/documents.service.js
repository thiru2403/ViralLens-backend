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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var DocumentsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.DocumentsService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const fs_1 = require("fs");
const path_1 = require("path");
const pdf_parse_1 = __importDefault(require("pdf-parse"));
const document_schema_1 = require("./document.schema");
const chunk_schema_1 = require("./chunk.schema");
const embedding_service_1 = require("./embedding.service");
let DocumentsService = DocumentsService_1 = class DocumentsService {
    constructor(docs, chunks, embeddings) {
        this.docs = docs;
        this.chunks = chunks;
        this.embeddings = embeddings;
        this.logger = new common_1.Logger(DocumentsService_1.name);
    }
    async list(userId) {
        return this.docs.find({ userId, isActive: true }).select('-storageName').sort({ createdAt: -1 }).lean();
    }
    async upload(userId, file) {
        if (!file || file.mimetype !== 'application/pdf')
            throw new common_1.BadRequestException('Only PDF files are supported');
        if (file.size > 20 * 1024 * 1024)
            throw new common_1.BadRequestException('Maximum file size is 20 MB');
        const title = file.originalname.replace(/\.pdf$/i, '');
        const latest = await this.docs.findOne({ userId, title }).sort({ version: -1 });
        const version = (latest?.version || 0) + 1;
        const doc = await this.docs.create({ userId, title, originalName: file.originalname, storageName: file.filename, version, isActive: true, status: 'processing' });
        try {
            const buffer = await new Promise((resolve, reject) => { const parts = []; (0, fs_1.createReadStream)(file.path).on('data', p => parts.push(Buffer.from(p))).on('end', () => resolve(Buffer.concat(parts))).on('error', reject); });
            const parsed = await (0, pdf_parse_1.default)(buffer);
            const pages = parsed.text.split('\f').map(p => p.trim()).filter(Boolean);
            const chunks = [];
            const maxChars = 1400, overlap = 180;
            pages.forEach((pageText, pageIndex) => {
                let start = 0;
                while (start < pageText.length) {
                    const end = Math.min(start + maxChars, pageText.length);
                    const text = pageText.slice(start, end).trim();
                    if (text.length > 30)
                        chunks.push({ text, page: pageIndex + 1, chunkIndex: chunks.length });
                    if (end === pageText.length)
                        break;
                    start = end - overlap;
                }
            });
            if (!chunks.length)
                throw new Error('No extractable text found. This may be a scanned PDF; OCR is not enabled in this version.');
            const vectors = [];
            for (let i = 0; i < chunks.length; i += 64)
                vectors.push(...await this.embeddings.embed(chunks.slice(i, i + 64).map(c => c.text)));
            await this.chunks.insertMany(chunks.map((c, i) => ({ ...c, userId: userId, documentId: doc._id, embedding: vectors[i] })), { ordered: true });
            doc.status = 'ready';
            doc.chunkCount = chunks.length;
            await doc.save();
            if (latest) {
                latest.isActive = false;
                await latest.save();
            }
            return { id: doc.id, title, version, status: doc.status, chunkCount: chunks.length };
        }
        catch (e) {
            doc.status = 'failed';
            doc.error = e instanceof Error ? e.message : 'Processing failed';
            await doc.save();
            this.logger.error(`Document processing failed: ${doc.id}`, e instanceof Error ? e.stack : '');
            throw new common_1.BadRequestException(doc.error);
        }
    }
    async remove(userId, id) {
        const doc = await this.docs.findOne({ _id: id, userId });
        if (!doc)
            throw new common_1.NotFoundException('Document not found');
        const versions = await this.docs.find({ userId, title: doc.title });
        const ids = versions.map(v => v._id);
        await this.chunks.deleteMany({ documentId: { $in: ids }, userId });
        await this.docs.deleteMany({ _id: { $in: ids }, userId });
        for (const version of versions) {
            const path = (0, path_1.join)(process.cwd(), 'uploads', version.storageName);
            if ((0, fs_1.existsSync)(path))
                (0, fs_1.unlinkSync)(path);
        }
        return { message: 'Document and all its versions and indexed chunks were permanently deleted' };
    }
    async getActiveChunks(userId) {
        const active = await this.docs.find({
            userId,
            isActive: true,
            status: 'ready',
        }).select('_id title version').lean();
        console.log("active", active);
        const chunks = await this.chunks.find({
            userId,
            documentId: { $in: active.map(d => String(d._id)) },
        }).lean();
        console.log('User ID:', userId);
        console.log('Active documents:', active.length);
        console.log('Chunks found:', chunks.length);
        return { active, chunks };
    }
};
exports.DocumentsService = DocumentsService;
exports.DocumentsService = DocumentsService = DocumentsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(document_schema_1.DocumentRecord.name)),
    __param(1, (0, mongoose_1.InjectModel)(chunk_schema_1.DocumentChunk.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        embedding_service_1.EmbeddingService])
], DocumentsService);
//# sourceMappingURL=documents.service.js.map