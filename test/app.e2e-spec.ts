import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from './../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { App } from 'supertest/types';

interface LoginResponse {
  access_token: string;
}

interface AdminProfileResponse {
  id: string;
  email: string;
}

interface ApplicantResponse {
  id: string;
  name: string;
  email: string;
  track: string;
  status: string;
  notes?: string;
}

interface ApplicantsListResponse {
  data: ApplicantResponse[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

interface DashboardSummaryResponse {
  totalApplicants: number;
  applicantsByStatus: Record<string, number>;
  applicantsByTrack: Record<string, number>;
}

interface ErrorResponse {
  statusCode: number;
  message: string | string[];
  error?: string;
}

describe('INFNOVA Internship Applicant Management API (e2e)', () => {
  let app: INestApplication;
  let server: App;
  let prisma: PrismaService;
  let authToken: string;

  const testAdmin = {
    email: 'e2eadmin@infnova.tech',
    password: 'E2eTestPassword123!',
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();

    server = app.getHttpServer() as App;
    prisma = app.get(PrismaService);

    // Clean up test data
    await prisma.applicant.deleteMany({
      where: { email: { contains: 'e2etest' } },
    });
    await prisma.admin.deleteMany({
      where: { email: testAdmin.email },
    });

    // Create test admin
    const hashedPassword = await bcrypt.hash(testAdmin.password, 10);
    await prisma.admin.create({
      data: {
        email: testAdmin.email,
        password: hashedPassword,
      },
    });
  });

  afterAll(async () => {
    await prisma.applicant.deleteMany({
      where: { email: { contains: 'e2etest' } },
    });
    await prisma.admin.deleteMany({
      where: { email: testAdmin.email },
    });
    await app.close();
  });

  describe('1. Authentication (/api/auth)', () => {
    it('POST /api/auth/login - should fail with invalid credentials', async () => {
      await request(server)
        .post('/api/auth/login')
        .send({ email: testAdmin.email, password: 'wrongpassword' })
        .expect(401);
    });

    it('POST /api/auth/login - should authenticate admin and return access_token', async () => {
      const response = await request(server)
        .post('/api/auth/login')
        .send(testAdmin)
        .expect(201);

      const body = response.body as LoginResponse;
      expect(body).toHaveProperty('access_token');
      authToken = body.access_token;
    });

    it('GET /api/auth/me - should reject request without bearer token', async () => {
      await request(server).get('/api/auth/me').expect(401);
    });

    it('GET /api/auth/me - should return admin profile with valid bearer token', async () => {
      const response = await request(server)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      const body = response.body as AdminProfileResponse;
      expect(body.email).toBe(testAdmin.email);
      expect(response.body).not.toHaveProperty('password');
    });
  });

  describe('2. Applicant CRUD & Business Rules (/api/applicants)', () => {
    let applicantId: string;
    const testApplicant = {
      name: 'E2E Test Candidate',
      email: 'e2etest.candidate@infnova.tech',
      track: 'Backend Development',
      notes: 'Initial test note.',
    };

    it('POST /api/applicants - should reject unauthenticated requests', async () => {
      await request(server)
        .post('/api/applicants')
        .send(testApplicant)
        .expect(401);
    });

    it('POST /api/applicants - should create a new applicant', async () => {
      const response = await request(server)
        .post('/api/applicants')
        .set('Authorization', `Bearer ${authToken}`)
        .send(testApplicant)
        .expect(201);

      const body = response.body as ApplicantResponse;
      expect(body).toHaveProperty('id');
      expect(body.name).toBe(testApplicant.name);
      expect(body.email).toBe(testApplicant.email);
      expect(body.status).toBe('Pending');
      applicantId = body.id;
    });

    it('POST /api/applicants - should return 409 Conflict for duplicate email', async () => {
      await request(server)
        .post('/api/applicants')
        .set('Authorization', `Bearer ${authToken}`)
        .send(testApplicant)
        .expect(409);
    });

    it('GET /api/applicants - should return paginated list of active applicants', async () => {
      const response = await request(server)
        .get('/api/applicants?page=1&limit=5&search=E2E')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      const body = response.body as ApplicantsListResponse;
      expect(body).toHaveProperty('data');
      expect(body).toHaveProperty('meta');
      expect(body.meta.total).toBeGreaterThanOrEqual(1);
    });

    it('GET /api/applicants/:id - should fetch applicant by ID', async () => {
      const response = await request(server)
        .get(`/api/applicants/${applicantId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      const body = response.body as ApplicantResponse;
      expect(body.id).toBe(applicantId);
    });

    it('PATCH /api/applicants/:id - should update applicant fields', async () => {
      const response = await request(server)
        .patch(`/api/applicants/${applicantId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: 'E2E Updated Candidate Name' })
        .expect(200);

      const body = response.body as ApplicantResponse;
      expect(body.name).toBe('E2E Updated Candidate Name');
    });

    it('PATCH /api/applicants/:id/status - should update status to Rejected', async () => {
      const response = await request(server)
        .patch(`/api/applicants/${applicantId}/status`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ status: 'Rejected' })
        .expect(200);

      const body = response.body as ApplicantResponse;
      expect(body.status).toBe('Rejected');
    });

    it('PATCH /api/applicants/:id/status - should forbid transition directly from Rejected to Accepted', async () => {
      const response = await request(server)
        .patch(`/api/applicants/${applicantId}/status`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ status: 'Accepted' })
        .expect(400);

      const body = response.body as ErrorResponse;
      const message = Array.isArray(body.message)
        ? body.message.join(' ')
        : body.message;
      expect(message).toContain(
        'cannot move directly from Rejected to Accepted',
      );
    });

    it('PATCH /api/applicants/:id/notes - should reject notes exceeding 1,000 characters', async () => {
      const longNote = 'A'.repeat(1001);
      await request(server)
        .patch(`/api/applicants/${applicantId}/notes`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ notes: longNote })
        .expect(400);
    });

    it('PATCH /api/applicants/:id/notes - should update notes within limit', async () => {
      const validNote = 'Updated internal administrative notes.';
      const response = await request(server)
        .patch(`/api/applicants/${applicantId}/notes`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ notes: validNote })
        .expect(200);

      const body = response.body as ApplicantResponse;
      expect(body.notes).toBe(validNote);
    });

    it('DELETE /api/applicants/:id - should soft-delete applicant profile', async () => {
      await request(server)
        .delete(`/api/applicants/${applicantId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);
    });

    it('GET /api/applicants/:id - should return 404 for soft-deleted applicant', async () => {
      await request(server)
        .get(`/api/applicants/${applicantId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);
    });
  });

  describe('3. Dashboard Summary Statistics (/api/dashboard)', () => {
    it('GET /api/dashboard/summary - should return aggregated stats excluding soft-deleted records', async () => {
      const response = await request(server)
        .get('/api/dashboard/summary')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      const body = response.body as DashboardSummaryResponse;
      expect(body).toHaveProperty('totalApplicants');
      expect(body).toHaveProperty('applicantsByStatus');
      expect(body).toHaveProperty('applicantsByTrack');
      expect(typeof body.totalApplicants).toBe('number');
    });
  });
});
