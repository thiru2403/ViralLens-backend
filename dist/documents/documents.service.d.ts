import { Model, Types } from 'mongoose';
import { DocumentRecord } from './document.schema';
import { DocumentChunk } from './chunk.schema';
import { EmbeddingService } from './embedding.service';
export declare class DocumentsService {
    private docs;
    private chunks;
    private embeddings;
    private logger;
    constructor(docs: Model<DocumentRecord>, chunks: Model<DocumentChunk>, embeddings: EmbeddingService);
    list(userId: string): Promise<(import("mongoose").FlattenMaps<{
        _id: string;
        userId: string;
        title: string;
        originalName: string;
        storageName: string;
        version: number;
        isActive: boolean;
        status: "processing" | "ready" | "failed";
        chunkCount: number;
        error?: string | undefined;
    }> & Required<{
        _id: string;
    }> & {
        __v: number;
    })[]>;
    upload(userId: string, file: Express.Multer.File): Promise<{
        id: any;
        title: string;
        version: number;
        status: "ready";
        chunkCount: number;
    }>;
    remove(userId: string, id: string): Promise<{
        message: string;
    }>;
    getActiveChunks(userId: string): Promise<{
        active: (import("mongoose").FlattenMaps<{
            _id: string;
            userId: string;
            title: string;
            originalName: string;
            storageName: string;
            version: number;
            isActive: boolean;
            status: "processing" | "ready" | "failed";
            chunkCount: number;
            error?: string | undefined;
        }> & Required<{
            _id: string;
        }> & {
            __v: number;
        })[];
        chunks: (import("mongoose").FlattenMaps<{
            id: string;
            userId: string;
            documentId: string;
            text: string;
            page: number;
            chunkIndex: number;
            embedding: number[];
        }> & {
            _id: Types.ObjectId;
        } & {
            __v: number;
        })[];
    }>;
}
