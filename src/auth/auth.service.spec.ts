import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { PrismaService } from '../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

describe('AuthService Unit Tests', () => {
  let service: AuthService;

  const prismaMock = {
    admin: {
      findUnique: jest.fn(),
    },
  };

  const jwtMock = {
    sign: jest.fn().mockReturnValue('mocked_jwt_bearer_token_string'),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
        {
          provide: JwtService,
          useValue: jwtMock,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  describe('validateAdmin()', () => {
    it('should return the admin object without password if email and password match', async () => {
      const mockPasswordHash = await bcrypt.hash('AdminPass123!', 10);

      const mockAdminRow = {
        id: 'uuid-1',
        email: 'admin@infnova.tech',
        password: mockPasswordHash,
      };

      prismaMock.admin.findUnique.mockResolvedValue(mockAdminRow);

      const result = await service.validateAdmin({
        email: 'admin@infnova.tech',
        password: 'AdminPass123!',
      });

      expect(result).toBeDefined();
      expect(result.email).toBe('admin@infnova.tech');
    });

    it('should throw UnauthorizedException if admin email is not found', async () => {
      prismaMock.admin.findUnique.mockResolvedValue(null);

      await expect(
        service.validateAdmin({
          email: 'fake@infnova.tech',
          password: 'AnyPassword',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException if password does not match', async () => {
      const mockPasswordHash = await bcrypt.hash('CorrectPassword123', 10);

      prismaMock.admin.findUnique.mockResolvedValue({
        id: 'uuid-1',
        email: 'admin@infnova.tech',
        password: mockPasswordHash,
      });

      await expect(
        service.validateAdmin({
          email: 'admin@infnova.tech',
          password: 'WrongPasswordInput',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('login()', () => {
    it('should return an access_token', () => {
      const mockAdminProfile = {
        id: 'uuid-1',
        email: 'admin@infnova.tech',
      };

      const result = service.login(mockAdminProfile);

      expect(result).toHaveProperty('access_token');
      expect(result.access_token).toBe('mocked_jwt_bearer_token_string');
    });
  });
});
