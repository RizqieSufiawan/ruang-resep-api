import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
  ValidationPipe,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { AiService } from './ai.service.js';
import { ParseRecipeDto } from './dto/parse-recipe.dto.js';

@Controller('ai')
@UseGuards(JwtAuthGuard)
export class AiController {
  constructor(private readonly aiService: AiService) {}

  // Mengubah teks resep bebas menjadi DRAF data form. Tidak menyimpan apa pun ke database.
  @Post('parse-recipe')
  @HttpCode(HttpStatus.OK)
  parseRecipe(
    @Body(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    )
    dto: ParseRecipeDto,
  ) {
    return this.aiService.parseRecipe(dto.text);
  }
}
