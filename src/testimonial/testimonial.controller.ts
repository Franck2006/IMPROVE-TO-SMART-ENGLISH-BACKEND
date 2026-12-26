import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Public } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { TestimonialDto } from './testimonial.dto';
import { TestimonialService } from './testimonial.service';

@ApiTags('Testimonials')
@Controller('testimonials')
export class TestimonialController {
  constructor(private readonly service: TestimonialService) {}

  @Public()
  @Get('get-all-testimonials')
  @ApiOperation({ summary: 'List testimonials', description: 'Returns paginated training center testimonials with their optional photos.' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number starting at 1.' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Number of records per page, up to 100.' })
  @ApiResponse({ status: 200, description: 'Paginated testimonials.' })
  findAll(@Query() pagination: PaginationDto) { return this.service.findAll(pagination); }

  @Public()
  @Get('get-testimonial/:id')
  @ApiOperation({ summary: 'Get a testimonial', description: 'Returns one testimonial and its optional photo.' })
  @ApiParam({ name: 'id', description: 'Testimonial ID.' })
  @ApiResponse({ status: 404, description: 'Testimonial not found.' })
  findOne(@Param('id') id: string) { return this.service.findOne(id); }

  @Post('create-testimonial')
  @ApiBearerAuth()
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Create a testimonial', description: 'Creates a training center testimonial. Admin only.' })
  @ApiResponse({ status: 201, description: 'Testimonial created.' })
  create(@Body() data: TestimonialDto) { return this.service.create(data); }

  @Patch('update-testimonial/:id')
  @ApiBearerAuth()
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Update a testimonial', description: 'Updates testimonial text, attribution, or photo.' })
  @ApiParam({ name: 'id', description: 'Testimonial ID.' })
  @ApiResponse({ status: 404, description: 'Testimonial not found.' })
  update(@Param('id') id: string, @Body() data: Partial<TestimonialDto>) { return this.service.update(id, data); }

  @Delete('delete-testimonial/:id')
  @ApiBearerAuth()
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Delete a testimonial', description: 'Deletes a testimonial. Admin only.' })
  @ApiParam({ name: 'id', description: 'Testimonial ID.' })
  @ApiResponse({ status: 404, description: 'Testimonial not found.' })
  remove(@Param('id') id: string) { return this.service.remove(id); }
}
