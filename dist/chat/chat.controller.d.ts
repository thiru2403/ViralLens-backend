import { ChatService } from './chat.service';
declare class AskDto {
    question: string;
}
export declare class ChatController {
    private chat;
    constructor(chat: ChatService);
    ask(user: any, dto: AskDto): Promise<{
        answer: string;
        sources: any[];
    }>;
}
export {};
