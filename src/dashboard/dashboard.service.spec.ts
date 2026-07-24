import { Test, TestingModule } from '@nestjs/testing';
import { DashboardService } from './dashboard.service';
import { PrismaService } from '../prisma/prisma.service';

describe('DashboardService', () => {
  let service: DashboardService;

  const mockPrismaService = {
    applicant: {
      findMany: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DashboardService,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    service = module.get<DashboardService>(DashboardService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return aggregated summary statistics for active applicants', async () => {
    const mockActiveApplicants = [
      {
        id: '1',
        status: 'Pending',
        track: 'Backend Development',
        deletedAt: null,
      },
      {
        id: '2',
        status: 'Accepted',
        track: 'Frontend Development',
        deletedAt: null,
      },
      {
        id: '3',
        status: 'Pending',
        track: 'Backend Development',
        deletedAt: null,
      },
    ];
    mockPrismaService.applicant.findMany.mockResolvedValue(
      mockActiveApplicants,
    );

    const summary = await service.getSummary();

    expect(summary.totalApplicants).toBe(3);
    expect(summary.applicantsByStatus.Pending).toBe(2);
    expect(summary.applicantsByStatus.Accepted).toBe(1);
    expect(summary.applicantsByTrack['Backend Development']).toBe(2);
    expect(summary.applicantsByTrack['Frontend Development']).toBe(1);
  });
});
