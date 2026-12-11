
import { Injectable } from '@nestjs/common';
import { OllamaService } from '../common/ollama.service';

@Injectable()
export class EmbeddingService {
  constructor(private readonly ollama: OllamaService) {}

  async embed(texts: string[]): Promise<number[][]> {
    return this.ollama.embed(texts);
  }

  async answer(question: string, context: string): Promise<string> {
    return this.ollama.answer(question, context);
  }
}
