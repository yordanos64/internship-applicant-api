import { Test, TestingModule } from '@nestjs/testing';
import { ApplicantsService } from './applicants.service';
import { PrismaService } from '../prisma/prisma.service';
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';

describe('ApplicantsService', () => {
  let service: ApplicantsService;

  const mockPrismaService = {
    applicant: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      update: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ApplicantsService,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    service = module.get<ApplicantsService>(ApplicantsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a new applicant if email is unique', async () => {
      const createDto = {
        name: 'John Doe',
        email: 'john@example.com',
        track: 'Backend Development',
      };
      mockPrismaService.applicant.findUnique.mockResolvedValue(null);
      mockPrismaService.applicant.create.mockResolvedValue({
        id: '1',
        ...createDto,
        status: 'Pending',
      });

      const result = await service.create(createDto);
      expect(result.id).toBe('1');
      expect(mockPrismaService.applicant.create).toHaveBeenCalled();
    });

    it('should throw ConflictException if email already exists', async () => {
      const createDto = {
        name: 'John Doe',
        email: 'john@example.com',
        track: 'Backend Development',
      };
      mockPrismaService.applicant.findUnique.mockResolvedValue({
        id: '1',
        email: 'john@example.com',
      });

      await expect(service.create(createDto)).rejects.toThrow(
        ConflictException,
      );
    });
  });

  describe('findAll', () => {
    it('should return paginated applicants data with metadata', async () => {
      const mockApplicants = [
        {
          id: '1',
          name: 'John Doe',
          email: 'john@example.com',
          track: 'Backend Development',
          status: 'Pending',
        },
      ];
      mockPrismaService.applicant.count.mockResolvedValue(1);
      mockPrismaService.applicant.findMany.mockResolvedValue(mockApplicants);

      const result = await service.findAll({ page: 1, limit: 10 });
      expect(result.data).toEqual(mockApplicants);
      expect(result.meta.total).toBe(1);
      expect(result.meta.page).toBe(1);
      expect(result.meta.totalPages).toBe(1);
    });
  });

  describe('findOne', () => {
    it('should return applicant if found and not deleted', async () => {
      const mockApplicant = { id: '1', name: 'John Doe', deletedAt: null };
      mockPrismaService.applicant.findFirst.mockResolvedValue(mockApplicant);

      const result = await service.findOne('1');
      expect(result).toEqual(mockApplicant);
    });

    it('should throw NotFoundException if applicant not found', async () => {
      mockPrismaService.applicant.findFirst.mockResolvedValue(null);
      await expect(service.findOne('1')).rejects.toThrow(NotFoundException);
    });
  });

  describe('updateStatus', () => {
    it('should forbid transition directly from Rejected to Accepted', async () => {
      mockPrismaService.applicant.findFirst.mockResolvedValue({
        id: '1',
        status: 'Rejected',
        deletedAt: null,
      });

      await expect(
        service.updateStatus('1', { status: 'Accepted' }),
      ).rejects.toThrow(BadRequestException);
    });

    it('should allow transition from Pending to Shortlisted', async () => {
      mockPrismaService.applicant.findFirst.mockResolvedValue({
        id: '1',
        status: 'Pending',
        deletedAt: null,
      });
      mockPrismaService.applicant.update.mockResolvedValue({
        id: '1',
        status: 'Shortlisted',
      });

      const res = await service.updateStatus('1', { status: 'Shortlisted' });
      expect(res.status).toBe('Shortlisted');
    });
  });

  describe('softDelete', () => {
    it('should update deletedAt timestamp', async () => {
      mockPrismaService.applicant.findFirst.mockResolvedValue({
        id: '1',
        deletedAt: null,
      });
      mockPrismaService.applicant.update.mockResolvedValue({
        id: '1',
        deletedAt: new Date(),
      });

      await service.softDelete('1');

      expect(mockPrismaService.applicant.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: '1' },
        }),
      );
    });
  });
});
