import { OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
export declare class OllamaService implements OnModuleInit {
    private readonly config;
    private readonly logger;
    private readonly baseUrl;
    private readonly chatModel;
    private readonly embeddingModel;
    constructor(config: ConfigService);
    onModuleInit(): Promise<void>;
    embed(texts: string[]): Promise<number[][]>;
    answer(question: string, context: string): Promise<string>;
}
