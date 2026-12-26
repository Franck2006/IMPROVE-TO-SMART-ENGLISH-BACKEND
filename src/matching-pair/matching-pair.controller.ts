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
  ApiTags,
} from '@nestjs/swagger';
import { Roles } from '../auth/decorators/roles.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { ExerciseDetailService } from '../exercise/exercise-detail.service';
import { PrismaService } from '../prisma/prisma.service';

@ApiTags('Matching pairs')
@ApiBearerAuth()
@Roles('ADMIN', 'COACH')
@Controller('matching-pairs')
export class MatchingPairController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly service: ExerciseDetailService,
  ) {}
  @Get('get-all/:questionId')
  @ApiOperation({
    summary: 'List matching pairs',
    description: 'Returns paginated matching pairs for a question.',
  })
  @ApiParam({ name: 'questionId' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  list(@Param('questionId') questionId: string, @Query() p: PaginationDto) {
    return this.service.list(this.prisma.matchingPair, { questionId }, p);
  }
  @Post('create')
  @ApiOperation({
    summary: 'Create matching pair',
    description: 'Adds a left and right text pair to a question.',
  })
  create(@Body() body: any) {
    return this.prisma.matchingPair.create({ data: body });
  }
  @Patch('update/:id')
  @ApiOperation({
    summary: 'Update matching pair',
    description: 'Updates a matching pair.',
  })
  @ApiParam({ name: 'id' })
  async update(@Param('id') id: string, @Body() body: any) {
    await this.service.require(
      this.prisma.matchingPair,
      { id },
      'Matching pair not found',
    );
    return this.prisma.matchingPair.update({ where: { id }, data: body });
  }
  @Delete('delete/:id')
  @ApiOperation({
    summary: 'Delete matching pair',
    description: 'Deletes a matching pair.',
  })
  @ApiParam({ name: 'id' })
  async remove(@Param('id') id: string) {
    await this.service.require(
      this.prisma.matchingPair,
      { id },
      'Matching pair not found',
    );
    return this.prisma.matchingPair.delete({ where: { id } });
  }
}
