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
import { NotificationModule } from './notification/notification.module';
import { AssignmentModule } from './assignment/assignment.module';
import { AssignmentTargetModule } from './assignment-target/assignment-target.module';
import { AssignmentSubmissionModule } from './assignment-submission/assignment-submission.module';
import { AssignmentGroupModule } from './assignment-group/assignment-group.module';
import { ClassGroupModule } from './class-group/class-group.module';
import { LiveSessionModule } from './live-session/live-session.module';
import { LiveSessionParticipantModule } from './live-session-participant/live-session-participant.module';
import { OrganizationModule } from './organization/organization.module';
import { FlashcardCategoryModule } from './flashcard-category/flashcard-category.module';
import { ContentCategoryModule } from './content-category/content-category.module';
import { ArticleModule } from './article/article.module';
import { MediaContentModule } from './media-content/media-content.module';
import { GroupStudentModule } from './group-student/group-student.module';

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
    NotificationModule,
    AssignmentModule,
    AssignmentTargetModule,
    AssignmentSubmissionModule,
    AssignmentGroupModule,
    ClassGroupModule,
    LiveSessionModule,
    LiveSessionParticipantModule,
    OrganizationModule,
    FlashcardCategoryModule,
    ContentCategoryModule,
    ArticleModule,
    MediaContentModule,
    GroupStudentModule,
  ],
})
export class AppModule {}
