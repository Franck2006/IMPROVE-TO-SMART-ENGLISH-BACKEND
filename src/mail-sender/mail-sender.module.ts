import { Global, Module } from '@nestjs/common';
import { MailSenderService } from './mail-sender.service';

@Global()
@Module({
  providers: [MailSenderService],
  exports: [MailSenderService],
})
export class MailSenderModule {}
