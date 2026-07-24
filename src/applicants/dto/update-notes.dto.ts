import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateNotesDto {
  @ApiProperty({
    description: 'Internal administrative feedback or profile notes',
    example: 'Excellent technical problem-solving alignment.',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000, {
    message: 'Administrative feedback notes cannot exceed 1000 characters.',
  })
  notes: string;
}
