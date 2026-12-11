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
exports.DocumentChunkSchema = exports.DocumentChunk = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const crypto_1 = require("crypto");
let DocumentChunk = class DocumentChunk {
};
exports.DocumentChunk = DocumentChunk;
__decorate([
    (0, mongoose_1.Prop)({
        type: String,
        required: true,
        unique: true,
        default: () => (0, crypto_1.randomUUID)(),
    }),
    __metadata("design:type", String)
], DocumentChunk.prototype, "id", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], DocumentChunk.prototype, "userId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], DocumentChunk.prototype, "documentId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], DocumentChunk.prototype, "text", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", Number)
], DocumentChunk.prototype, "page", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", Number)
], DocumentChunk.prototype, "chunkIndex", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [Number], required: true }),
    __metadata("design:type", Array)
], DocumentChunk.prototype, "embedding", void 0);
exports.DocumentChunk = DocumentChunk = __decorate([
    (0, mongoose_1.Schema)({
        timestamps: true,
        collection: 'document_chunks',
        id: false,
    })
], DocumentChunk);
exports.DocumentChunkSchema = mongoose_1.SchemaFactory.createForClass(DocumentChunk);
exports.DocumentChunkSchema.index({ userId: 1, documentId: 1 });
//# sourceMappingURL=chunk.schema.js.map