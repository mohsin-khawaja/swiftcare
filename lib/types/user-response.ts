export type Answer = string | string[] | number;

/** Answers collected by the questionnaire, keyed by question ID. */
export type ResponseMap = Record<string, Answer>;

export interface UserResponse {
  questionId: string;
  answer: Answer;
  timestamp: Date;
}

export interface SessionData {
  sessionId: string;
  category: string;
  responses: UserResponse[];
  startedAt: Date;
  completedAt?: Date;
}
