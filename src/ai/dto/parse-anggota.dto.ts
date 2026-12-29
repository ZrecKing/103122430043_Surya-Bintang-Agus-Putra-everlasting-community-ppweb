import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class ParseAnggotaDto {
  @IsString({ message: 'teks harus berupa string' })
  @IsNotEmpty({ message: 'teks tidak boleh kosong' })
  @MinLength(5, { message: 'teks minimal 5 karakter' })
  @MaxLength(1000, { message: 'teks maksimal 1000 karakter' })
  teks!: string;
}
