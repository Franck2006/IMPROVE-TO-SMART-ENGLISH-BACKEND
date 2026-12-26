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

@ApiTags('Accepted blank answers')
@ApiBearerAuth()
@Roles('ADMIN', 'COACH')
@Controller('accepted-blank-answers')
export class AcceptedBlankAnswerController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly service: ExerciseDetailService,
  ) {}
  @Get('get-all/:blankId')
  @ApiOperation({
    summary: 'List accepted answers',
    description: 'Returns paginated accepted answers for a question blank.',
  })
  @ApiParam({ name: 'blankId' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  list(@Param('blankId') blankId: string, @Query() p: PaginationDto) {
    return this.service.list(this.prisma.acceptedBlankAnswer, { blankId }, p);
  }
  @Post('create')
  @ApiOperation({
    summary: 'Add accepted answer',
    description: 'Adds a valid response for a question blank.',
  })
  create(@Body() body: any) {
    return this.prisma.acceptedBlankAnswer.create({ data: body });
  }
  @Patch('update/:id')
  @ApiOperation({
    summary: 'Update accepted answer',
    description: 'Updates accepted answer text.',
  })
  @ApiParam({ name: 'id' })
  async update(@Param('id') id: string, @Body() body: any) {
    await this.service.require(
      this.prisma.acceptedBlankAnswer,
      { id },
      'Accepted answer not found',
    );
    return this.prisma.acceptedBlankAnswer.update({
      where: { id },
      data: body,
    });
  }
  @Delete('delete/:id')
  @ApiOperation({
    summary: 'Delete accepted answer',
    description: 'Removes a valid response for a blank.',
  })
  @ApiParam({ name: 'id' })
  async remove(@Param('id') id: string) {
    await this.service.require(
      this.prisma.acceptedBlankAnswer,
      { id },
      'Accepted answer not found',
    );
    return this.prisma.acceptedBlankAnswer.delete({ where: { id } });
  }
}
