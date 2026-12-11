import { Injectable, BadRequestException } from '@nestjs/common';
import { DocumentsService } from '../documents/documents.service';
import { EmbeddingService } from '../documents/embedding.service';

function cosine(a: number[], b: number[]) {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < Math.min(a.length, b.length); i++) { dot += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i]; }
  return dot / (Math.sqrt(na) * Math.sqrt(nb) || 1);
}
@Injectable()
export class ChatService {
  constructor(private documents: DocumentsService, private embeddings: EmbeddingService) {}
  // async ask(userId: string, question: string) {
  //   const { active, chunks } = await this.documents.getActiveChunks(userId);
  //   console.log(active, chunks)
  //   if (!active.length || !chunks.length) throw new BadRequestException('Upload and process at least one PDF before asking questions');
  //   const [queryVector] = await this.embeddings.embed([question]);
  //   const ranked = chunks.map(c => ({ chunk: c, score: cosine(queryVector, c.embedding) })).sort((a, b) => b.score - a.score).slice(0, 6);
  //   const relevant = ranked.filter(x => x.score >= Number(process.env.MIN_SIMILARITY || 0.18));
  //   if (!relevant.length) return { answer: "I couldn't find that information in your documents.", sources: [] };
  //   const sourceMap = new Map<string, any>();
  //   const context = relevant.map((item, i) => {
  //     const doc = active.find(d => String(d._id) === String(item.chunk.documentId));
  //     const sourceId = `S${i + 1}`;
  //     sourceMap.set(sourceId, { sourceId, documentId: String(item.chunk.documentId), document: doc?.title || 'Document', version: doc?.version, page: item.chunk.page, excerpt: item.chunk.text.slice(0, 500), relevance: Number(item.score.toFixed(3)) });
  //     return `[${sourceId}] Document: ${doc?.title || 'Document'} (version ${doc?.version}, page ${item.chunk.page})\n${item.chunk.text}`;
  //   }).join('\n\n---\n\n');
  //   const answer = await this.embeddings.answer(question, context);
  //   return { answer, sources: [...sourceMap.values()] };
  // }

  async ask(userId: string, question: string) {
    const totalStart = Date.now();

    const retrievalStart = Date.now();
    const { active, chunks } =
      await this.documents.getActiveChunks(userId);

    console.log(
      `[PERF] Document retrieval: ${Date.now() - retrievalStart} ms`,
    );

    if (!active.length || !chunks.length) {
      throw new BadRequestException(
        'Upload and process at least one PDF before asking questions',
      );
    }

    const embeddingStart = Date.now();
    const [queryVector] = await this.embeddings.embed([question]);

    console.log(
      `[PERF] Query embedding: ${Date.now() - embeddingStart} ms`,
    );

    const rankingStart = Date.now();

    const ranked = chunks
      .map(c => ({
        chunk: c,
        score: cosine(queryVector, c.embedding),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);

    const relevant = ranked.filter(
      x => x.score >= Number(process.env.MIN_SIMILARITY || 0.18),
    );

    console.log(
      `[PERF] Ranking: ${Date.now() - rankingStart} ms`,
    );

    if (!relevant.length) {
      return {
        answer: "I couldn't find that information in your documents.",
        sources: [],
      };
    }

    const sourceMap = new Map<string, any>();

    const context = relevant.map((item, i) => {
      const doc = active.find(
        d => String(d._id) === String(item.chunk.documentId),
      );

      const sourceId = `S${i + 1}`;

      sourceMap.set(sourceId, {
        sourceId,
        documentId: String(item.chunk.documentId),
        document: doc?.title || 'Document',
        version: doc?.version,
        page: item.chunk.page,
        excerpt: item.chunk.text.slice(0, 500),
        relevance: Number(item.score.toFixed(3)),
      });

      return `[${sourceId}] ${doc?.title || 'Document'}, page ${item.chunk.page}\n${item.chunk.text}`;
    }).join('\n\n');

    const answerStart = Date.now();

    const answer = await this.embeddings.answer(question, context);

    console.log(
      `[PERF] Ollama answer generation: ${Date.now() - answerStart} ms`,
    );

    console.log(
      `[PERF] TOTAL: ${Date.now() - totalStart} ms`,
    );

    return {
      answer,
      sources: [...sourceMap.values()],
    };
  }

}
