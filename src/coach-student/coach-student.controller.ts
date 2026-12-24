import { Body, Controller, Delete, Get, Param, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Roles } from '../auth/decorators/roles.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { CoachStudentService } from './coach-student.service';
import { CreateCoachStudentDto } from './dto/create-coach-student.dto';

@ApiTags('Coach students')
@ApiBearerAuth()
@Roles('ADMIN', 'COACH')
@Controller('coach-students')
export class CoachStudentController {
  constructor(private readonly coachStudentService: CoachStudentService) {}

  @Post('create-coach-student')
  @ApiOperation({ summary: 'Assign a coach to a student', description: 'Creates a coach-student relationship using profile IDs.' })
  @ApiResponse({ status: 201, description: 'The coach-student relationship was created.' })
  createCoachStudent(@Body() data: CreateCoachStudentDto) {
    return this.coachStudentService.create(data);
  }

  @Get('get-all-coach-students')
  @ApiOperation({ summary: 'List coach-student relationships', description: 'Returns a paginated list of coach-student assignments.' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (starts at 1).' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Records per page (1–100).' })
  @ApiResponse({ status: 200, description: 'Paginated relationships and pagination metadata.' })
  getAllCoachStudents(@Query() pagination: PaginationDto) {
    return this.coachStudentService.findAll(pagination);
  }

  @Get('get-coach-student/:studentId/:coachId')
  @ApiOperation({ summary: 'Get a coach-student relationship', description: 'Finds the assignment identified by both profile IDs.' })
  @ApiParam({ name: 'studentId', description: 'Student profile ID.' })
  @ApiParam({ name: 'coachId', description: 'Coach profile ID.' })
  @ApiResponse({ status: 200, description: 'The requested relationship.' })
  @ApiResponse({ status: 404, description: 'Relationship not found.' })
  findOne(
    @Param('studentId') studentId: string,
    @Param('coachId') coachId: string,
  ) {
    return this.coachStudentService.findOne(studentId, coachId);
  }

  @Delete('delete-coach-student/:studentId/:coachId')
  @ApiOperation({ summary: 'Remove a coach-student relationship', description: 'Deletes the assignment identified by both profile IDs.' })
  @ApiParam({ name: 'studentId', description: 'Student profile ID.' })
  @ApiParam({ name: 'coachId', description: 'Coach profile ID.' })
  @ApiResponse({ status: 200, description: 'The deleted relationship.' })
  @ApiResponse({ status: 404, description: 'Relationship not found.' })
  remove(
    @Param('studentId') studentId: string,
    @Param('coachId') coachId: string,
  ) {
    return this.coachStudentService.remove(studentId, coachId);
  }
}
