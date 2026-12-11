import { Module } from "@nestjs/common";
import { AuthModule } from "src/auth/auth.module";
import { DocumentsModule } from "src/documents/documents.module";
import { ChatController } from "./chat.controller";
import { ChatService } from "./chat.service";

@Module({
  imports: [DocumentsModule, AuthModule],
  controllers: [ChatController],
  providers: [ChatService],
})
export class ChatModule {}