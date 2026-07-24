import { IsIn, IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export const ALLOWED_STATUSES = [
  'Pending',
  'Shortlisted',
  'Accepted',
  'Rejected',
] as const;

export class UpdateStatusDto {
  @ApiProperty({
    description: 'The updated status of the application profile',
    example: 'Shortlisted',
    enum: ALLOWED_STATUSES,
  })
  @IsString()
  @IsNotEmpty({ message: 'Status is required.' })
  @IsIn(ALLOWED_STATUSES, {
    message: `Status must be one of: ${ALLOWED_STATUSES.join(', ')}`,
  })
  status: string;
}
