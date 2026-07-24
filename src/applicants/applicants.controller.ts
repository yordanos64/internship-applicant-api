import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApplicantsService } from './applicants.service';
import { CreateApplicantDto } from './dto/create-applicant.dto';
import { UpdateApplicantDto } from './dto/update-applicant.dto';
import { UpdateStatusDto } from './dto/update-status.dto';
import { UpdateNotesDto } from './dto/update-notes.dto';
import { QueryApplicantDto } from './dto/query-applicant.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
  ApiParam,
} from '@nestjs/swagger';

@ApiTags('Applicants Management')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/applicants')
export class ApplicantsController {
  constructor(private readonly applicantsService: ApplicantsService) {}

  @Post()
  @ApiOperation({ summary: 'Register a brand new internship applicant record' })
  @ApiResponse({ status: 201, description: 'Applicant created successfully.' })
  @ApiResponse({
    status: 400,
    description: 'Bad Request - Validation failure.',
  })
  @ApiResponse({
    status: 409,
    description: 'Conflict - Email address already registered.',
  })
  create(@Body() createApplicantDto: CreateApplicantDto) {
    return this.applicantsService.create(createApplicantDto);
  }

  @Get()
  @ApiOperation({
    summary:
      'Retrieve paginated, searched, and filtered list of active applicants',
  })
  @ApiResponse({
    status: 200,
    description: 'Paginated applicant records returned successfully.',
  })
  findAll(@Query() query: QueryApplicantDto) {
    return this.applicantsService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Fetch a single active applicant profile by unique ID',
  })
  @ApiParam({ name: 'id', description: 'Applicant UUID' })
  @ApiResponse({ status: 200, description: 'Applicant profile details.' })
  @ApiResponse({
    status: 404,
    description: 'Applicant not found or soft-deleted.',
  })
  findOne(@Param('id') id: string) {
    return this.applicantsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update general fields of an active applicant' })
  @ApiParam({ name: 'id', description: 'Applicant UUID' })
  @ApiResponse({ status: 200, description: 'Applicant updated successfully.' })
  @ApiResponse({ status: 404, description: 'Applicant not found.' })
  @ApiResponse({
    status: 409,
    description: 'Conflict - Email address already in use.',
  })
  update(
    @Param('id') id: string,
    @Body() updateApplicantDto: UpdateApplicantDto,
  ) {
    return this.applicantsService.update(id, updateApplicantDto);
  }

  @Patch(':id/status')
  @ApiOperation({
    summary:
      'Update an applicant status (Pending, Shortlisted, Accepted, Rejected)',
  })
  @ApiParam({ name: 'id', description: 'Applicant UUID' })
  @ApiResponse({
    status: 200,
    description: 'Applicant status updated successfully.',
  })
  @ApiResponse({
    status: 400,
    description:
      'Bad Request - Direct status move from Rejected to Accepted is forbidden.',
  })
  @ApiResponse({ status: 404, description: 'Applicant not found.' })
  updateStatus(
    @Param('id') id: string,
    @Body() updateStatusDto: UpdateStatusDto,
  ) {
    return this.applicantsService.updateStatus(id, updateStatusDto);
  }

  @Patch(':id/notes')
  @ApiOperation({
    summary: 'Add or update internal administrative feedback notes',
  })
  @ApiParam({ name: 'id', description: 'Applicant UUID' })
  @ApiResponse({
    status: 200,
    description: 'Internal notes updated successfully.',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request - Notes exceed 1,000 character limit.',
  })
  @ApiResponse({ status: 404, description: 'Applicant not found.' })
  updateNotes(@Param('id') id: string, @Body() updateNotesDto: UpdateNotesDto) {
    return this.applicantsService.updateNotes(id, updateNotesDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Soft-delete an applicant profile record' })
  @ApiParam({ name: 'id', description: 'Applicant UUID' })
  @ApiResponse({
    status: 200,
    description: 'Applicant soft-deleted successfully.',
  })
  @ApiResponse({ status: 404, description: 'Applicant not found.' })
  remove(@Param('id') id: string) {
    return this.applicantsService.softDelete(id);
  }
}
