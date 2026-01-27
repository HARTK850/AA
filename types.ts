export type Page = 'home' | 'game' | 'tutor' | 'progress' | 'lab';

export enum Difficulty {
  BEGINNER = 'מתחיל',
  INTERMEDIATE = 'מתקדם',
  ADVANCED = 'אלוף'
}

export enum Topic {
  ADDITION = 'חיבור',
  SUBTRACTION = 'חיסור',
  MULTIPLICATION = 'כפל',
  DIVISION = 'חילוק',
  FRACTIONS = 'שברים'
}

export interface UserStats {
  xp: number;
  level: number;
  streak: number;
  coins: number;
  gamesPlayed: number;
  correctAnswers: number;
}

export interface MathProblem {
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  topic: Topic;
  difficulty: Difficulty;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  isLoading?: boolean;
}