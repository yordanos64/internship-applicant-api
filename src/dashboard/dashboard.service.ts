import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  /**
   * Calculate aggregate summary statistics for all active (non-deleted) applicants.
   */
  async getSummary() {
    const activeApplicants = await this.prisma.applicant.findMany({
      where: { deletedAt: null },
    });

    const total = activeApplicants.length;

    // Initialize default status structure
    const applicantsByStatus: Record<string, number> = {
      Pending: 0,
      Shortlisted: 0,
      Accepted: 0,
      Rejected: 0,
    };

    // Initialize default track structure
    const applicantsByTrack: Record<string, number> = {
      'Frontend Development': 0,
      'Backend Development': 0,
      'Mobile Development': 0,
      'UI/UX Design': 0,
      'Data Analytics': 0,
    };

    for (const applicant of activeApplicants) {
      if (applicantsByStatus[applicant.status] !== undefined) {
        applicantsByStatus[applicant.status] += 1;
      } else {
        applicantsByStatus[applicant.status] = 1;
      }

      if (applicantsByTrack[applicant.track] !== undefined) {
        applicantsByTrack[applicant.track] += 1;
      } else {
        applicantsByTrack[applicant.track] = 1;
      }
    }

    return {
      totalApplicants: total,
      applicantsByStatus,
      applicantsByTrack,
    };
  }
}
