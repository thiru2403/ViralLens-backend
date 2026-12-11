import { Controller, Get, Post, Delete, Param, UseGuards, UseInterceptors, UploadedFile, BadRequestException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { randomUUID } from 'crypto';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { CurrentUser } from '../common/current-user.decorator';
import { DocumentsService } from './documents.service';

@Controller('documents')
@UseGuards(JwtAuthGuard)
export class DocumentsController {
  constructor(private service: DocumentsService) {}
  @Get() 
  list(@CurrentUser() user: any) { 
    return this.service.list(user.userId);
   }

  @Post('upload')
  @UseInterceptors(FileInterceptor('file', { storage: diskStorage({ destination: './uploads', filename: (_req, file, cb) => cb(null, `${randomUUID()}${extname(file.originalname).toLowerCase()}`) }), limits: { fileSize: 20 * 1024 * 1024 }, fileFilter: (_req, file, cb) => file.mimetype === 'application/pdf' ? cb(null, true) : cb(new BadRequestException('Only PDF files are supported'), false) }))
  upload(@CurrentUser() user: any, @UploadedFile() file: Express.Multer.File) {
    console.log(user)
     return this.service.upload(user.userId, file);
    
    }

  @Delete(':id') 
  remove(@CurrentUser() user: any, @Param('id') id: string) {
     return this.service.remove(user.userId, id); 
    
  }
}
