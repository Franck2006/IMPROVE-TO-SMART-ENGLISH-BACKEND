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
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { User } from '../../generated/prisma/client';
import { PaginationDto } from '../common/dto/pagination.dto';
import { CreateFlashcardDto } from './dto/create-flashcard.dto';
import { UpdateFlashcardDto } from './dto/update-flashcard.dto';
import { CreateFlashcardExampleDto } from './dto/create-flashcard-example.dto';
import { FlashcardService } from './flashcard.service';

@ApiTags('Flashcards')
@Controller('flashcards')
export class FlashcardController {
  constructor(private readonly service: FlashcardService) {}

  @Public()
  @Get('get-all-flashcards')
  @ApiOperation({
    summary: 'List flashcards',
    description:
      'Returns public flashcards with examples and linked media using pagination.',
  })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  @ApiResponse({ status: 200, description: 'Paginated flashcards.' })
  list(@Query() pagination: PaginationDto) {
    return this.service.list(pagination);
  }

  @Public()
  @Get('get-flashcard/:id')
  @ApiOperation({
    summary: 'Get a flashcard',
    description: 'Returns one flashcard with examples and linked media.',
  })
  @ApiParam({ name: 'id' })
  @ApiResponse({ status: 404, description: 'Flashcard not found.' })
  get(@Param('id') id: string) {
    return this.service.get(id);
  }

  @Post('create-flashcard')
  @ApiBearerAuth()
  @Roles('ADMIN')
  @ApiOperation({
    summary: 'Create a flashcard',
    description:
      'Creates a flashcard. Only admins can manage flashcard content.',
  })
  @ApiResponse({ status: 201, description: 'Flashcard created.' })
  create(@Body() data: CreateFlashcardDto) {
    return this.service.create(data);
  }

  @Patch('update-flashcard/:id')
  @ApiBearerAuth()
  @Roles('ADMIN')
  @ApiOperation({
    summary: 'Update a flashcard',
    description:
      'Updates an existing flashcard. Only admins can manage flashcard content.',
  })
  @ApiParam({ name: 'id' })
  @ApiResponse({ status: 404, description: 'Flashcard not found.' })
  update(@Param('id') id: string, @Body() data: UpdateFlashcardDto) {
    return this.service.update(id, data);
  }

  @Delete('delete-flashcard/:id')
  @ApiBearerAuth()
  @Roles('ADMIN')
  @ApiOperation({
    summary: 'Delete a flashcard',
    description:
      'Deletes a flashcard and its related examples, likes, and favorites.',
  })
  @ApiParam({ name: 'id' })
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }

  @Public()
  @Get(':flashcardId/examples')
  @ApiOperation({
    summary: 'List flashcard examples',
    description: 'Returns paginated examples for a flashcard.',
  })
  @ApiParam({ name: 'flashcardId' })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  examples(
    @Param('flashcardId') id: string,
    @Query() pagination: PaginationDto,
  ) {
    return this.service.listExamples(id, pagination);
  }

  @Post('examples/create')
  @ApiBearerAuth()
  @Roles('ADMIN')
  @ApiOperation({
    summary: 'Create a flashcard example',
    description:
      'Adds an example sentence to a flashcard. Only admins can manage flashcard content.',
  })
  createExample(@Body() data: CreateFlashcardExampleDto) {
    return this.service.createExample(data);
  }

  @Patch('examples/update/:id')
  @ApiBearerAuth()
  @Roles('ADMIN')
  @ApiOperation({
    summary: 'Update a flashcard example',
    description:
      'Updates an example sentence. Only admins can manage flashcard content.',
  })
  @ApiParam({ name: 'id' })
  updateExample(
    @Param('id') id: string,
    @Body() data: Partial<CreateFlashcardExampleDto>,
  ) {
    return this.service.updateExample(id, data);
  }

  @Delete('examples/delete/:id')
  @ApiBearerAuth()
  @Roles('ADMIN')
  @ApiOperation({
    summary: 'Delete a flashcard example',
    description: 'Deletes an example sentence from a flashcard.',
  })
  @ApiParam({ name: 'id' })
  deleteExample(@Param('id') id: string) {
    return this.service.removeExample(id);
  }

  @Post(':id/like')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Like a flashcard',
    description:
      'Likes a flashcard as the authenticated user. Requires sign-in.',
  })
  @ApiParam({ name: 'id' })
  like(@Param('id') id: string, @CurrentUser() user: User) {
    return this.service.like(id, user.id);
  }

  @Delete(':id/like')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Unlike a flashcard',
    description: 'Removes the authenticated user’s like from a flashcard.',
  })
  @ApiParam({ name: 'id' })
  unlike(@Param('id') id: string, @CurrentUser() user: User) {
    return this.service.unlike(id, user.id);
  }

  @Post(':id/favorite')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Favorite a flashcard',
    description: 'Saves a flashcard to the authenticated user’s favorites.',
  })
  @ApiParam({ name: 'id' })
  favorite(@Param('id') id: string, @CurrentUser() user: User) {
    return this.service.favorite(id, user.id);
  }

  @Delete(':id/favorite')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Remove a favorite',
    description: 'Removes a flashcard from the authenticated user’s favorites.',
  })
  @ApiParam({ name: 'id' })
  unfavorite(@Param('id') id: string, @CurrentUser() user: User) {
    return this.service.unfavorite(id, user.id);
  }
}
