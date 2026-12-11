import { HydratedDocument } from 'mongoose';
export type DocumentRecordDocument = HydratedDocument<DocumentRecord>;
export declare class DocumentRecord {
    _id: string;
    userId: string;
    title: string;
    originalName: string;
    storageName: string;
    version: number;
    isActive: boolean;
    status: 'processing' | 'ready' | 'failed';
    chunkCount: number;
    error?: string;
}
export declare const DocumentSchema: import("mongoose").Schema<DocumentRecord, import("mongoose").Model<DocumentRecord, any, any, any, import("mongoose").Document<unknown, any, DocumentRecord, any, {}> & DocumentRecord & Required<{
    _id: string;
}> & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, DocumentRecord, import("mongoose").Document<unknown, {}, import("mongoose").FlatRecord<DocumentRecord>, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").FlatRecord<DocumentRecord> & Required<{
    _id: string;
}> & {
    __v: number;
}>;
