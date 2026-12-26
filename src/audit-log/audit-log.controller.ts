import { Controller, Get, Param, Query } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { Roles } from '../auth/decorators/roles.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { AuditLogService } from './audit-log.service';

class AuditLogFiltersDto {
  @IsOptional() @IsString() userId?: string;
  @IsOptional() @IsString() entity?: string;
  @IsOptional() @IsString() entityId?: string;
}

@ApiTags('Audit logs')
@ApiBearerAuth()
@Roles('ADMIN')
@Controller('audit-logs')
export class AuditLogController {
  constructor(private readonly auditLogService: AuditLogService) {}

  @Get('get-all')
  @ApiOperation({
    summary: 'List audit logs',
    description:
      'Returns a paginated audit history. Admin only. Optional filters can narrow results by user or entity.',
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'userId', required: false, type: String })
  @ApiQuery({ name: 'entity', required: false, type: String })
  @ApiQuery({ name: 'entityId', required: false, type: String })
  findAll(
    @Query() pagination: PaginationDto,
    @Query() filters: AuditLogFiltersDto,
  ) {
    return this.auditLogService.findAll(pagination, filters);
  }

  @Get('get-one/:id')
  @ApiOperation({
    summary: 'Get an audit log',
    description:
      'Returns one audit entry, including its user when available. Admin only.',
  })
  @ApiParam({ name: 'id', description: 'Audit log ID.' })
  @ApiResponse({ status: 404, description: 'Audit log not found.' })
  findOne(@Param('id') id: string) {
    return this.auditLogService.findOne(id);
  }
}
