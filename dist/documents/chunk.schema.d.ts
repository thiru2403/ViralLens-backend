import { HydratedDocument } from 'mongoose';
export type DocumentChunkDocument = HydratedDocument<DocumentChunk>;
export declare class DocumentChunk {
    id: string;
    userId: string;
    documentId: string;
    text: string;
    page: number;
    chunkIndex: number;
    embedding: number[];
}
export declare const DocumentChunkSchema: import("mongoose").Schema<DocumentChunk, import("mongoose").Model<DocumentChunk, any, any, any, import("mongoose").Document<unknown, any, DocumentChunk, any, {}> & DocumentChunk & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, DocumentChunk, import("mongoose").Document<unknown, {}, import("mongoose").FlatRecord<DocumentChunk>, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").FlatRecord<DocumentChunk> & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}>;
