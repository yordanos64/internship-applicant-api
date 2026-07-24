import {
  Controller,
  Post,
  Body,
  Get,
  UseGuards,
  Request,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

export interface AuthenticatedRequest {
  user: {
    id: string;
    email: string;
  };
}

@ApiTags('Authentication')
@Controller('api/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @ApiOperation({
    summary:
      'Authenticate administrator session credentials to receive a bearer token',
  })
  async login(@Body() loginDto: LoginDto) {
    const admin = await this.authService.validateAdmin(loginDto);
    return this.authService.login(admin);
  }

  @Get('me')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary:
      'Retrieve verified profile metadata of the active administrative session',
  })
  getProfile(@Request() req: AuthenticatedRequest) {
    return req.user;
  }
}
