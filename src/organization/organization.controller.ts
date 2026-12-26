import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Public } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { CreateMilestoneDto, CreateTestimonialDto } from './dto/organization.dto';
import { OrganizationService } from './organization.service';

@ApiTags('Training center content')
@Controller()
export class OrganizationController {
  constructor(private readonly service: OrganizationService) {}

  @Public() @Get('milestones/get-all') @ApiOperation({ summary: 'List milestones', description: 'Returns paginated milestones for the training center.' }) @ApiQuery({ name: 'page', required: false, type: Number }) @ApiQuery({ name: 'limit', required: false, type: Number })
  listMilestones(@Query() page: PaginationDto) { return this.service.listMilestones(page); }
  @Post('milestones/create') @ApiBearerAuth() @Roles('ADMIN') @ApiOperation({ summary: 'Create a milestone', description: 'Adds a training center milestone. Admin only.' })
  createMilestone(@Body() data: CreateMilestoneDto) { return this.service.createMilestone(data); }
  @Patch('milestones/update/:id') @ApiBearerAuth() @Roles('ADMIN') @ApiOperation({ summary: 'Update a milestone', description: 'Updates a training center milestone.' }) @ApiParam({ name: 'id' })
  updateMilestone(@Param('id') id: string, @Body() data: Partial<CreateMilestoneDto>) { return this.service.updateMilestone(id, data); }
  @Delete('milestones/delete/:id') @ApiBearerAuth() @Roles('ADMIN') @ApiOperation({ summary: 'Delete a milestone', description: 'Deletes a training center milestone.' }) @ApiParam({ name: 'id' })
  deleteMilestone(@Param('id') id: string) { return this.service.removeMilestone(id); }

  @Public() @Get('testimonials/get-all') @ApiOperation({ summary: 'List testimonials', description: 'Returns paginated testimonials for the training center.' }) @ApiQuery({ name: 'page', required: false, type: Number }) @ApiQuery({ name: 'limit', required: false, type: Number })
  listTestimonials(@Query() page: PaginationDto) { return this.service.listTestimonials(page); }
  @Post('testimonials/create') @ApiBearerAuth() @Roles('ADMIN') @ApiOperation({ summary: 'Create a testimonial', description: 'Adds a training center testimonial. Admin only.' })
  createTestimonial(@Body() data: CreateTestimonialDto) { return this.service.createTestimonial(data); }
  @Patch('testimonials/update/:id') @ApiBearerAuth() @Roles('ADMIN') @ApiOperation({ summary: 'Update a testimonial', description: 'Updates a training center testimonial.' }) @ApiParam({ name: 'id' }) @ApiResponse({ status: 404, description: 'Testimonial not found.' })
  updateTestimonial(@Param('id') id: string, @Body() data: Partial<CreateTestimonialDto>) { return this.service.updateTestimonial(id, data); }
  @Delete('testimonials/delete/:id') @ApiBearerAuth() @Roles('ADMIN') @ApiOperation({ summary: 'Delete a testimonial', description: 'Deletes a training center testimonial.' }) @ApiParam({ name: 'id' })
  deleteTestimonial(@Param('id') id: string) { return this.service.removeTestimonial(id); }
}
