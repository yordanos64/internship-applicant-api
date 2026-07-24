import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({
    description: 'The registered administrator email address',
    example: 'admin@infnova.tech',
  })
  @IsEmail({}, { message: 'Please provide a valid administrator email.' })
  email: string;

  @ApiProperty({
    description: 'The secure administrative password account passphrase',
    example: 'AdminPass123!',
  })
  @IsString()
  @IsNotEmpty({ message: 'Password is required to log in.' })
  @MinLength(6, { message: 'Password must be at least 6 characters long.' })
  password: string;
}
