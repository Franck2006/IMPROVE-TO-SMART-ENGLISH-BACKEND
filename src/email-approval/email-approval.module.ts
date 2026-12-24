import { Module } from '@nestjs/common';
import { EmailApprovalController } from './email-approval.controller';
import { EmailApprovalService } from './email-approval.service';
@Module({ controllers: [EmailApprovalController], providers: [EmailApprovalService] })
export class EmailApprovalModule {}
