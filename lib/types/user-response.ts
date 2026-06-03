export interface UserResponse {
  questionId: string;
  answer: string | string[] | number;
  timestamp: Date;
}

export interface SessionData {
  sessionId: string;
  category: string;
  responses: UserResponse[];
  startedAt: Date;
  completedAt?: Date;
}
