import {
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export const ALLOWED_TRACKS = [
  'Frontend Development',
  'Backend Development',
  'Mobile Development',
  'UI/UX Design',
  'Data Analytics',
] as const;

export class CreateApplicantDto {
  @ApiProperty({
    description: 'The full name of the applicant',
    example: 'Yordanos Assefa',
  })
  @IsString()
  @IsNotEmpty({ message: 'Applicant name is required.' })
  name: string;

  @ApiProperty({
    description: 'The unique contact email of the applicant',
    example: 'yordanos@test.com',
  })
  @IsEmail({}, { message: 'Please provide a valid contact email address.' })
  email: string;

  @ApiProperty({
    description: 'The target internship track',
    example: 'Backend Development',
    enum: ALLOWED_TRACKS,
  })
  @IsString()
  @IsNotEmpty({ message: 'Learning track path assignment is required.' })
  @IsIn(ALLOWED_TRACKS, {
    message: `Track must be one of: ${ALLOWED_TRACKS.join(', ')}`,
  })
  track: string;

  @ApiPropertyOptional({
    description: 'Optional initial internal notes',
    example: 'Strong background in Node.js and TypeScript.',
  })
  @IsOptional()
  @IsString()
  @MaxLength(1000, {
    message: 'Administrative feedback notes cannot exceed 1000 characters.',
  })
  notes?: string;
}
