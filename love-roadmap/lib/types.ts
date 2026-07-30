export type AnswerOption = 'A' | 'B' | 'C' | 'D' | null;

export interface OMRSet {
  id: string;
  title: string;
  numberOfQuestions: number;
  answerKey: Record<number, AnswerOption>;
  createdAt: number;
}

export interface Attempt {
  id: string;
  setId: string;
  answers: Record<number, AnswerOption>;
  score: number;
  total: number;
  date: number;
}
