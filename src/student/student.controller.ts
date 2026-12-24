import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Roles } from '../auth/decorators/roles.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { CreateStudentDto } from './dto/create-student.dto';
import { UpdateStudentDto } from './dto/update-student.dto';
import { StudentService } from './student.service';

@ApiTags('Students')
@ApiBearerAuth()
@Roles('ADMIN', 'COACH')
@Controller('students')
export class StudentController {
  constructor(private readonly studentService: StudentService) {}

  @Post('create-student')
  @ApiOperation({ summary: 'Create a student profile', description: 'Creates a student profile for an existing application user.' })
  @ApiResponse({ status: 201, description: 'The student profile was created.' })
  createStudent(@Body() data: CreateStudentDto) {
    return this.studentService.create(data);
  }

  @Get('get-all-students')
  @ApiOperation({ summary: 'List students', description: 'Returns a paginated list of student profiles.' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (starts at 1).' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Records per page (1–100).' })
  @ApiResponse({ status: 200, description: 'Paginated student profiles and pagination metadata.' })
  getAllStudents(@Query() pagination: PaginationDto) {
    return this.studentService.findAll(pagination);
  }

  @Get('get-student/:id')
  @ApiOperation({ summary: 'Get a student', description: 'Returns one student profile by its profile ID.' })
  @ApiParam({ name: 'id', description: 'Student profile ID.' })
  @ApiResponse({ status: 200, description: 'The requested student profile.' })
  @ApiResponse({ status: 404, description: 'Student profile not found.' })
  getStudent(@Param('id') id: string) {
    return this.studentService.findOne(id);
  }

  @Patch('update-student/:id')
  @ApiOperation({ summary: 'Update a student', description: 'Updates fields on an existing student profile.' })
  @ApiParam({ name: 'id', description: 'Student profile ID.' })
  @ApiResponse({ status: 200, description: 'The updated student profile.' })
  @ApiResponse({ status: 404, description: 'Student profile not found.' })
  updateStudent(@Param('id') id: string, @Body() data: UpdateStudentDto) {
    return this.studentService.update(id, data);
  }

  @Delete('delete-student/:id')
  @ApiOperation({ summary: 'Delete a student', description: 'Deletes a student profile by its profile ID.' })
  @ApiParam({ name: 'id', description: 'Student profile ID.' })
  @ApiResponse({ status: 200, description: 'The deleted student profile.' })
  @ApiResponse({ status: 404, description: 'Student profile not found.' })
  removeStudent(@Param('id') id: string) {
    return this.studentService.remove(id);
  }
}
