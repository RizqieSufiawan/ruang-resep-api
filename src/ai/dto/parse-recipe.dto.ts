import { IsString, MaxLength, MinLength } from 'class-validator';
import { Transform } from 'class-transformer';

export class ParseRecipeDto {
  // Teks resep bebas dari pengguna, misalnya hasil copy dari chat.
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'Teks resep harus berupa teks.' })
  @MinLength(20, { message: 'Teks resep minimal 20 karakter.' })
  @MaxLength(3000, { message: 'Teks resep maksimal 3000 karakter.' })
  text!: string;
}
