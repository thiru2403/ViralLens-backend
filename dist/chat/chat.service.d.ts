import { DocumentsService } from '../documents/documents.service';
import { EmbeddingService } from '../documents/embedding.service';
export declare class ChatService {
    private documents;
    private embeddings;
    constructor(documents: DocumentsService, embeddings: EmbeddingService);
    ask(userId: string, question: string): Promise<{
        answer: string;
        sources: any[];
    }>;
}
