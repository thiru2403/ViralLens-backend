import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { createReadStream, existsSync, unlinkSync } from 'fs';
import { join } from 'path';
import pdf from 'pdf-parse';
import { DocumentRecord } from './document.schema';
import { DocumentChunk } from './chunk.schema';
import { EmbeddingService } from './embedding.service';

@Injectable()
export class DocumentsService {
  private logger = new Logger(DocumentsService.name);
  constructor(
    @InjectModel(DocumentRecord.name)
    private docs: Model<DocumentRecord>,

    @InjectModel(DocumentChunk.name)
    private chunks: Model<DocumentChunk>,

    private embeddings: EmbeddingService,
  ) { }
  async list(userId: string) {
    return this.docs.find({ userId, isActive: true }).select('-storageName').sort({ createdAt: -1 }).lean();
  }
  async upload(userId: string, file: Express.Multer.File) {
    if (!file || file.mimetype !== 'application/pdf') throw new BadRequestException('Only PDF files are supported');
    if (file.size > 20 * 1024 * 1024) throw new BadRequestException('Maximum file size is 20 MB');
    const title = file.originalname.replace(/\.pdf$/i, '');
    const latest = await this.docs.findOne({ userId, title }).sort({ version: -1 });
    const version = (latest?.version || 0) + 1;
    const doc = await this.docs.create({ userId, title, originalName: file.originalname, storageName: file.filename, version, isActive: true, status: 'processing' });
    try {
      const buffer = await new Promise<Buffer>((resolve, reject) => { const parts: Buffer[] = []; createReadStream(file.path).on('data', p => parts.push(Buffer.from(p))).on('end', () => resolve(Buffer.concat(parts))).on('error', reject); });
      const parsed = await pdf(buffer);
      const pages = parsed.text.split('\f').map(p => p.trim()).filter(Boolean);
      const chunks: { text: string; page: number; chunkIndex: number }[] = [];
      const maxChars = 1400, overlap = 180;
      pages.forEach((pageText, pageIndex) => {
        let start = 0;
        while (start < pageText.length) {
          const end = Math.min(start + maxChars, pageText.length);
          const text = pageText.slice(start, end).trim();
          if (text.length > 30) chunks.push({ text, page: pageIndex + 1, chunkIndex: chunks.length });
          if (end === pageText.length) break;
          start = end - overlap;
        }
      });
      if (!chunks.length) throw new Error('No extractable text found. This may be a scanned PDF; OCR is not enabled in this version.');
      const vectors: number[][] = [];
      for (let i = 0; i < chunks.length; i += 64) vectors.push(...await this.embeddings.embed(chunks.slice(i, i + 64).map(c => c.text)));
      await this.chunks.insertMany(chunks.map((c, i) => ({ ...c, userId: userId, documentId: doc._id, embedding: vectors[i] })), { ordered: true });
      doc.status = 'ready'; doc.chunkCount = chunks.length; await doc.save();
      if (latest) { latest.isActive = false; await latest.save(); }
      return { id: doc.id, title, version, status: doc.status, chunkCount: chunks.length };
    } catch (e) {
      doc.status = 'failed'; doc.error = e instanceof Error ? e.message : 'Processing failed'; await doc.save();
      this.logger.error(`Document processing failed: ${doc.id}`, e instanceof Error ? e.stack : '');
      throw new BadRequestException(doc.error);
    }
  }
  async remove(userId: string, id: string) {
    const doc = await this.docs.findOne({ _id: id, userId });
    if (!doc) throw new NotFoundException('Document not found');
    // A title represents one logical document; delete every stored version so old
    // inactive versions cannot remain orphaned after the user deletes the document.
    const versions = await this.docs.find({ userId, title: doc.title });
    const ids = versions.map(v => v._id);
    await this.chunks.deleteMany({ documentId: { $in: ids }, userId });
    await this.docs.deleteMany({ _id: { $in: ids }, userId });
    for (const version of versions) {
      const path = join(process.cwd(), 'uploads', version.storageName);
      if (existsSync(path)) unlinkSync(path);
    }
    return { message: 'Document and all its versions and indexed chunks were permanently deleted' };
  }

  async getActiveChunks(userId: string) {
  const active = await this.docs.find({
    userId,
    isActive: true,
    status: 'ready',
  }).select('_id title version').lean();

  console.log("active",active)

  const chunks = await this.chunks.find({
    userId,
    documentId: { $in: active.map(d => String(d._id)) },
  }).lean();

  console.log('User ID:', userId);
  console.log('Active documents:', active.length);
  console.log('Chunks found:', chunks.length);

  return { active, chunks };
}
}
