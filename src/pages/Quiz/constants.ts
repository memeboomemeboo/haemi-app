import { colors } from '@/shared/constants';

export const COLORS = {
  primary: colors.primary,
  primarySoft: '#fff3f0',
  text: '#3c3e3f',
  textAssistive: '#76787a',
  line: '#c1c2c3',
  fill: '#f7f7f7',
  white: '#ffffff',
} as const;

export const QUIZ_FEEDBACK_CORRECT_IMAGE = require('../../../assets/images/quiz-feedback-clap.png');
export const QUIZ_COMPLETE_IMAGE = require('../../../assets/images/quiz-complete-party.svg');
