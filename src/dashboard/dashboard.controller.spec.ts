import { Test, TestingModule } from '@nestjs/testing';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';

describe('DashboardController', () => {
  let controller: DashboardController;

  const mockDashboardService = {
    getSummary: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DashboardController],
      providers: [
        { provide: DashboardService, useValue: mockDashboardService },
      ],
    }).compile();

    controller = module.get<DashboardController>(DashboardController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should return summary from DashboardService', async () => {
    const mockSummary = {
      totalApplicants: 5,
      applicantsByStatus: {
        Pending: 3,
        Shortlisted: 1,
        Accepted: 1,
        Rejected: 0,
      },
      applicantsByTrack: { 'Backend Development': 5 },
    };
    mockDashboardService.getSummary.mockResolvedValue(mockSummary);

    const res = await controller.getSummary();
    expect(res).toEqual(mockSummary);
    expect(mockDashboardService.getSummary).toHaveBeenCalled();
  });
});
