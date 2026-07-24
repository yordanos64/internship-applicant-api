import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private prisma: PrismaService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(), // Extracts token string starting with 'Bearer '
      ignoreExpiration: false, // Rejects token if past 24h expiration
      secretOrKey: process.env.JWT_SECRET || 'fallback_secret_key',
    });
  }

  // Under the hood: Fires immediately after the token signature validates mathematically in memory
  async validate(payload: { sub: string; email: string }) {
    const admin = await this.prisma.admin.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        email: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    if (!admin) {
      throw new UnauthorizedException(
        'Session expired or administrative user removed.',
      );
    }
    // NestJS automatically binds this admin object to the incoming request payload stream (req.user)
    return admin;
  }
}
