import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Logger,
  Post,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import {
  CurrentUser,
  type CurrentUserPayload,
} from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AiService } from './ai.service';
import { ParseAnggotaDto } from './dto/parse-anggota.dto';

@UseGuards(JwtAuthGuard)
@Controller('ai')
export class AiController {
  private readonly logger = new Logger(AiController.name);

  constructor(private readonly aiService: AiService) {}

  @Post('parse-anggota')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  parseAnggota(
    @Body() dto: ParseAnggotaDto,
    @CurrentUser() user: CurrentUserPayload,
  ) {
    this.logger.debug(`POST /ai/parse-anggota diminta oleh ${user.email}`);
    return this.aiService.parseAnggota(dto.teks);
  }
}
