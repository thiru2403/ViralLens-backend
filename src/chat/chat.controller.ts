import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { IsNotEmpty, IsString, MinLength } from 'class-validator';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { CurrentUser } from '../common/current-user.decorator';
import { ChatService } from './chat.service';
class AskDto { @IsString() @IsNotEmpty() @MinLength(3) question: string; }
@Controller('chat')
@UseGuards(JwtAuthGuard)
export class ChatController {
  constructor(private chat: ChatService) {}
  @Post('ask') ask(@CurrentUser() user: any, @Body() dto: AskDto) { 
    return this.chat.ask(user.userId, dto.question); 
  }
}
