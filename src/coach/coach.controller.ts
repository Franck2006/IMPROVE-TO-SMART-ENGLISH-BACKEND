import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Roles } from '../auth/decorators/roles.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { CoachService } from './coach.service';
import { CreateCoachDto } from './dto/create-coach.dto';
import { UpdateCoachDto } from './dto/update-coach.dto';

@ApiTags('Coaches')
@ApiBearerAuth()
@Roles('ADMIN', 'COACH')
@Controller('coaches')
export class CoachController {
  constructor(private readonly coachService: CoachService) {}

  @Post('create-coach')
  @ApiOperation({ summary: 'Create a coach profile', description: 'Creates a coach profile for an existing application user.' })
  @ApiResponse({ status: 201, description: 'The coach profile was created.' })
  createCoach(@Body() data: CreateCoachDto) {
    return this.coachService.create(data);
  }

  @Get('get-all-coaches')
  @ApiOperation({ summary: 'List coaches', description: 'Returns a paginated list of coach profiles.' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (starts at 1).' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Records per page (1–100).' })
  @ApiResponse({ status: 200, description: 'Paginated coach profiles and pagination metadata.' })
  getAllCoaches(@Query() pagination: PaginationDto) {
    return this.coachService.findAll(pagination);
  }

  @Get('get-coach/:id')
  @ApiOperation({ summary: 'Get a coach', description: 'Returns one coach profile by its profile ID.' })
  @ApiParam({ name: 'id', description: 'Coach profile ID.' })
  @ApiResponse({ status: 200, description: 'The requested coach profile.' })
  @ApiResponse({ status: 404, description: 'Coach profile not found.' })
  getCoach(@Param('id') id: string) {
    return this.coachService.findOne(id);
  }

  @Patch('update-coach/:id')
  @ApiOperation({ summary: 'Update a coach', description: 'Updates fields on an existing coach profile.' })
  @ApiParam({ name: 'id', description: 'Coach profile ID.' })
  @ApiResponse({ status: 200, description: 'The updated coach profile.' })
  @ApiResponse({ status: 404, description: 'Coach profile not found.' })
  updateCoach(@Param('id') id: string, @Body() data: UpdateCoachDto) {
    return this.coachService.update(id, data);
  }

  @Delete('delete-coach/:id')
  @ApiOperation({ summary: 'Delete a coach', description: 'Deletes a coach profile by its profile ID.' })
  @ApiParam({ name: 'id', description: 'Coach profile ID.' })
  @ApiResponse({ status: 200, description: 'The deleted coach profile.' })
  @ApiResponse({ status: 404, description: 'Coach profile not found.' })
  deleteCoach(@Param('id') id: string) {
    return this.coachService.remove(id);
  }
}
