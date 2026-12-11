
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { randomUUID } from 'crypto';
import { HydratedDocument } from 'mongoose';

export type DocumentChunkDocument = HydratedDocument<DocumentChunk>;

@Schema({
  timestamps: true,
  collection: 'document_chunks',
  id: false,
})
export class DocumentChunk {
  @Prop({
    type: String,
    required: true,
    unique: true,
    default: () => randomUUID(),
  })
  id: string;

  @Prop({ required: true })
  userId: string;

  @Prop({ required: true })
  documentId: string;

  @Prop({ required: true })
  text: string;

  @Prop({ required: true })
  page: number;

  @Prop({ required: true })
  chunkIndex: number;

  @Prop({ type: [Number], required: true })
  embedding: number[];
}

export const DocumentChunkSchema =
  SchemaFactory.createForClass(DocumentChunk);

DocumentChunkSchema.index({ userId: 1, documentId: 1 });
