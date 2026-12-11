import { OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
export declare class OpenAIService implements OnModuleInit {
    private readonly configService;
    private readonly logger;
    private client;
    private chatModel;
    private embeddingModel;
    constructor(configService: ConfigService);
    onModuleInit(): void;
    embed(texts: string[]): Promise<number[][]>;
    answer(question: string, context: string): Promise<string>;
}
