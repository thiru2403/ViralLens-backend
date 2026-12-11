
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { AuthModule } from '../auth/auth.module';
import { OllamaModule } from '../common/ollama.module';

import { DocumentsController } from './documents.controller';
import { DocumentsService } from './documents.service';
import { EmbeddingService } from './embedding.service';

import {
  DocumentRecord,
  DocumentSchema,
} from './document.schema';

import {
  DocumentChunk,
  DocumentChunkSchema,
} from './chunk.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: DocumentRecord.name,
        schema: DocumentSchema,
      },
      {
        name: DocumentChunk.name,
        schema: DocumentChunkSchema,
      },
    ]),

    AuthModule,
    OllamaModule,
  ],

  controllers: [DocumentsController],

  providers: [
    DocumentsService,
    EmbeddingService,
  ],

  exports: [
    DocumentsService,
    EmbeddingService,
  ],
})
export class DocumentsModule {}
