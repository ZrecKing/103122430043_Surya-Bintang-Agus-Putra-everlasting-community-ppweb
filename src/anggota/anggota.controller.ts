import {
  Body,
  Controller,
  Delete,
  Get,
  Logger,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  CurrentUser,
  type CurrentUserPayload,
} from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AnggotaService } from './anggota.service';
import { CreateAnggotaDto } from './dto/create-anggota.dto';
import { UpdateAnggotaDto } from './dto/update-anggota.dto';

@UseGuards(JwtAuthGuard)
@Controller('anggota')
export class AnggotaController {
  private readonly logger = new Logger(AnggotaController.name);

  // Dependency Injection: Service di-inject Nest lewat constructor
  constructor(private readonly anggotaService: AnggotaService) {}

  @Post()
  create(@Body() dto: CreateAnggotaDto) {
    return this.anggotaService.create(dto);
  }

  @Get()
  findAll(@CurrentUser() user: CurrentUserPayload) {
    this.logger.debug(`GET /anggota diminta oleh ${user.email}`);
    return this.anggotaService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.anggotaService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateAnggotaDto) {
    return this.anggotaService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.anggotaService.remove(id);
  }
}
