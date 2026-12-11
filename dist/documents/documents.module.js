"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DocumentsModule = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const auth_module_1 = require("../auth/auth.module");
const ollama_module_1 = require("../common/ollama.module");
const documents_controller_1 = require("./documents.controller");
const documents_service_1 = require("./documents.service");
const embedding_service_1 = require("./embedding.service");
const document_schema_1 = require("./document.schema");
const chunk_schema_1 = require("./chunk.schema");
let DocumentsModule = class DocumentsModule {
};
exports.DocumentsModule = DocumentsModule;
exports.DocumentsModule = DocumentsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            mongoose_1.MongooseModule.forFeature([
                {
                    name: document_schema_1.DocumentRecord.name,
                    schema: document_schema_1.DocumentSchema,
                },
                {
                    name: chunk_schema_1.DocumentChunk.name,
                    schema: chunk_schema_1.DocumentChunkSchema,
                },
            ]),
            auth_module_1.AuthModule,
            ollama_module_1.OllamaModule,
        ],
        controllers: [documents_controller_1.DocumentsController],
        providers: [
            documents_service_1.DocumentsService,
            embedding_service_1.EmbeddingService,
        ],
        exports: [
            documents_service_1.DocumentsService,
            embedding_service_1.EmbeddingService,
        ],
    })
], DocumentsModule);
//# sourceMappingURL=documents.module.js.map