import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateApplicantDto } from './dto/create-applicant.dto';
import { UpdateApplicantDto } from './dto/update-applicant.dto';
import { UpdateStatusDto } from './dto/update-status.dto';
import { UpdateNotesDto } from './dto/update-notes.dto';
import { QueryApplicantDto } from './dto/query-applicant.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class ApplicantsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Register a new applicant.
   * Enforces email uniqueness.
   */
  async create(createApplicantDto: CreateApplicantDto) {
    const existing = await this.prisma.applicant.findUnique({
      where: { email: createApplicantDto.email },
    });
    if (existing) {
      throw new ConflictException(
        'An applicant with this email address already exists.',
      );
    }

    return this.prisma.applicant.create({
      data: {
        name: createApplicantDto.name,
        email: createApplicantDto.email,
        track: createApplicantDto.track,
        notes: createApplicantDto.notes ?? null,
        status: 'Pending',
      },
    });
  }

  /**
   * Retrieve paginated, filtered, searched, and sorted list of active applicants.
   */
  async findAll(query: QueryApplicantDto = {}) {
    const {
      page = 1,
      limit = 10,
      search,
      status,
      track,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = query;

    const where: Prisma.ApplicantWhereInput = {
      deletedAt: null,
    };

    if (search && search.trim() !== '') {
      const searchTerm = search.trim();
      where.OR = [
        { name: { contains: searchTerm } },
        { email: { contains: searchTerm } },
      ];
    }

    if (status) {
      where.status = status;
    }

    if (track) {
      where.track = track;
    }

    const total = await this.prisma.applicant.count({ where });
    const skip = (page - 1) * limit;

    const data = await this.prisma.applicant.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [sortBy]: sortOrder },
    });

    const totalPages = Math.ceil(total / limit) || 1;

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    };
  }

  /**
   * Fetch a single non-deleted applicant by ID.
   */
  async findOne(id: string) {
    const applicant = await this.prisma.applicant.findFirst({
      where: { id, deletedAt: null },
    });
    if (!applicant) {
      throw new NotFoundException('Applicant record profile not found.');
    }
    return applicant;
  }

  /**
   * General update of applicant fields (name, email, track).
   */
  async update(id: string, updateApplicantDto: UpdateApplicantDto) {
    await this.findOne(id);

    if (updateApplicantDto.email) {
      const existingEmail = await this.prisma.applicant.findUnique({
        where: { email: updateApplicantDto.email },
      });
      if (existingEmail && existingEmail.id !== id) {
        throw new ConflictException(
          'An applicant with this email address already exists.',
        );
      }
    }

    return this.prisma.applicant.update({
      where: { id },
      data: updateApplicantDto,
    });
  }

  /**
   * Update application status with business rule check (Rejected -> Accepted block).
   */
  async updateStatus(id: string, updateStatusDto: UpdateStatusDto) {
    const applicant = await this.findOne(id);

    if (
      applicant.status === 'Rejected' &&
      updateStatusDto.status === 'Accepted'
    ) {
      throw new BadRequestException(
        'An applicant cannot move directly from Rejected to Accepted.',
      );
    }

    return this.prisma.applicant.update({
      where: { id },
      data: { status: updateStatusDto.status },
    });
  }

  /**
   * Update internal feedback notes.
   */
  async updateNotes(id: string, updateNotesDto: UpdateNotesDto) {
    await this.findOne(id);

    return this.prisma.applicant.update({
      where: { id },
      data: { notes: updateNotesDto.notes },
    });
  }

  /**
   * Soft-delete an applicant.
   */
  async softDelete(id: string) {
    await this.findOne(id);

    return this.prisma.applicant.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }
}
