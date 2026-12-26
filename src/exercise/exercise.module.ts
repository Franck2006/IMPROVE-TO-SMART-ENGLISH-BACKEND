import { Module } from '@nestjs/common';
import { AcceptedBlankAnswerController } from '../accepted-blank-answer/accepted-blank-answer.controller';
import { ExerciseAnswerBlankController } from '../exercise-answer-blank/exercise-answer-blank.controller';
import { ExerciseAnswerMatchController } from '../exercise-answer-match/exercise-answer-match.controller';
import { ExerciseAnswerController } from '../exercise-answer/exercise-answer.controller';
import { ExerciseAttemptController } from '../exercise-attempt/exercise-attempt.controller';
import { ExerciseOptionController } from '../exercise-option/exercise-option.controller';
import { ExerciseQuestionController } from '../exercise-question/exercise-question.controller';
import { MatchingPairController } from '../matching-pair/matching-pair.controller';
import { QuestionBlankController } from '../question-blank/question-blank.controller';
import { ExerciseController } from './exercise.controller';
import { ExerciseDetailService } from './exercise-detail.service';
import { ExerciseService } from './exercise.service';

@Module({
  controllers: [
    ExerciseController,
    ExerciseQuestionController,
    ExerciseOptionController,
    MatchingPairController,
    QuestionBlankController,
    AcceptedBlankAnswerController,
    ExerciseAttemptController,
    ExerciseAnswerController,
    ExerciseAnswerMatchController,
    ExerciseAnswerBlankController,
  ],
  providers: [ExerciseService, ExerciseDetailService],
})
export class ExerciseModule {}
