import { Test, TestingModule } from '@nestjs/testing';
import { JwtStrategy } from './jwt.strategy';
import { PrismaService } from '../../prisma/prisma.service';
import { UnauthorizedException } from '@nestjs/common';

describe('JwtStrategy Unit Tests', () => {
  let strategy: JwtStrategy;

  const prismaMock = {
    admin: {
      findUnique: jest.fn(),
    },
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JwtStrategy,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
      ],
    }).compile();

    strategy = module.get<JwtStrategy>(JwtStrategy);
  });

  it('should be defined', () => {
    expect(strategy).toBeDefined();
  });

  describe('validate()', () => {
    it('should validate and return admin profile without password', async () => {
      const mockAdminProfile = {
        id: 'admin-uuid-1',
        email: 'admin@infnova.tech',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      prismaMock.admin.findUnique.mockResolvedValue(mockAdminProfile);

      const result = await strategy.validate({
        sub: 'admin-uuid-1',
        email: 'admin@infnova.tech',
      });

      expect(result).toEqual(mockAdminProfile);
      expect(prismaMock.admin.findUnique).toHaveBeenCalledWith({
        where: { id: 'admin-uuid-1' },
        select: {
          id: true,
          email: true,
          createdAt: true,
          updatedAt: true,
        },
      });
      expect(result).not.toHaveProperty('password');
    });

    it('should throw UnauthorizedException if admin does not exist', async () => {
      prismaMock.admin.findUnique.mockResolvedValue(null);

      await expect(
        strategy.validate({
          sub: 'non-existent-id',
          email: 'admin@infnova.tech',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });
});
