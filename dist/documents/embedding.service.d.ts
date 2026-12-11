import { OllamaService } from '../common/ollama.service';
export declare class EmbeddingService {
    private readonly ollama;
    constructor(ollama: OllamaService);
    embed(texts: string[]): Promise<number[][]>;
    answer(question: string, context: string): Promise<string>;
}
