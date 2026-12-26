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
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Public } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { CreateFlashcardCategoryDto } from './dto/flashcard-category.dto';
import { FlashcardCategoryService } from './flashcard-category.service';
@ApiTags('Flashcard categories')
@Controller('flashcard-categories')
export class FlashcardCategoryController {
  constructor(private readonly service: FlashcardCategoryService) {}
  @Public()
  @Get('get-all-flashcard-categories')
  @ApiOperation({
    summary: 'List flashcard categories',
    description: 'Returns public flashcard categories with pagination.',
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  list(@Query() p: PaginationDto) {
    return this.service.list(p);
  }

  @Public()
  @Get('get-flashcard-category/:id')
  @ApiOperation({
    summary: 'Get flashcard category',
    description: 'Returns one category and its flashcards.',
  })
  @ApiParam({ name: 'id' })
  @ApiResponse({ status: 404, description: 'Category not found.' })
  get(@Param('id') id: string) {
    return this.service.get(id);
  }
  @Post('create-flashcard-category')
  @ApiBearerAuth()
  @Roles('ADMIN')
  @ApiOperation({
    summary: 'Create category',
    description: 'Creates a flashcard category. Admin only.',
  })
  create(@Body() d: CreateFlashcardCategoryDto) {
    return this.service.create(d);
  }
  @Patch('update-flashcard-category/:id')
  @ApiBearerAuth()
  @Roles('ADMIN')
  @ApiOperation({
    summary: 'Update category',
    description: 'Updates a category.',
  })
  @ApiParam({ name: 'id' })
  update(
    @Param('id') id: string,
    @Body() d: Partial<CreateFlashcardCategoryDto>,
  ) {
    return this.service.update(id, d);
  }
  @Delete('delete-flashcard-category/:id')
  @ApiBearerAuth()
  @Roles('ADMIN')
  @ApiOperation({
    summary: 'Delete category',
    description:
      'Deletes a category; flashcards remain and lose the category link.',
  })
  @ApiParam({ name: 'id' })
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
