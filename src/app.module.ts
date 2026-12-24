import { Module } from '@nestjs/common';
import { MailSenderModule } from './mail-sender/mail-sender.module';
import { ConfigModule } from '@nestjs/config';
import { SupabaseModule } from './supabase/supabase.module';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { CoachModule } from './coach/coach.module';
import { StudentModule } from './student/student.module';
import { CoachStudentModule } from './coach-student/coach-student.module';
import { TeamMemberModule } from './team-member/team-member.module';
import { MediaModule } from './media/media.module';
import { UserAvatarModule } from './user-avatar/user-avatar.module';
import { FlashcardModule } from './flashcard/flashcard.module';
import { ContentApprovalModule } from './content-approval/content-approval.module';
import { MediaLikeModule } from './media-like/media-like.module';
import { EmailCampaignModule } from './email-campaign/email-campaign.module';
import { EmailRecipientModule } from './email-recipient/email-recipient.module';
import { EmailApprovalModule } from './email-approval/email-approval.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    MailSenderModule,
    SupabaseModule,
    PrismaModule,
    AuthModule,
    CoachModule,
    StudentModule,
    CoachStudentModule,
    TeamMemberModule,
    MediaModule,
    UserAvatarModule,
    FlashcardModule,
    ContentApprovalModule,
    MediaLikeModule,
    EmailCampaignModule,
    EmailRecipientModule,
    EmailApprovalModule,
  ],
})
export class AppModule {}
