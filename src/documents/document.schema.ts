
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { randomUUID } from 'crypto';
import { HydratedDocument, Types } from 'mongoose';

export type DocumentRecordDocument = HydratedDocument<DocumentRecord>;

@Schema({
  timestamps: true,
  collection: 'documents',
})
export class DocumentRecord {

   @Prop({
    type: String,
    default: () => randomUUID(),
  })
  _id: string;

  @Prop({ required: true, index: true })
  userId: string;

  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ required: true })
  originalName: string;

  @Prop({ required: true, unique: true })
  storageName: string;

  @Prop({ required: true, default: 1 })
  version: number;

  @Prop({ default: true, index: true })
  isActive: boolean;

  @Prop({
    enum: ['processing', 'ready', 'failed'],
    default: 'processing',
  })
  status: 'processing' | 'ready' | 'failed';

  @Prop({ default: 0 })
  chunkCount: number;

  @Prop()
  error?: string;
}

export const DocumentSchema = SchemaFactory.createForClass(DocumentRecord);

DocumentSchema.index({
  userId: 1,
  title: 1,
  version: -1,
});
