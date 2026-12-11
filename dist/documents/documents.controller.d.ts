import { DocumentsService } from './documents.service';
export declare class DocumentsController {
    private service;
    constructor(service: DocumentsService);
    list(user: any): Promise<(import("mongoose").FlattenMaps<{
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
    upload(user: any, file: Express.Multer.File): Promise<{
        id: any;
        title: string;
        version: number;
        status: "ready";
        chunkCount: number;
    }>;
    remove(user: any, id: string): Promise<{
        message: string;
    }>;
}
