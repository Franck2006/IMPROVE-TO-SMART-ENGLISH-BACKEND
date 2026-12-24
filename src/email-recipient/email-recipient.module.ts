import { Module } from '@nestjs/common';
import { EmailRecipientController } from './email-recipient.controller';
import { EmailRecipientService } from './email-recipient.service';
@Module({ controllers: [EmailRecipientController], providers: [EmailRecipientService] })
export class EmailRecipientModule {}
