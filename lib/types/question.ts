export interface Question {
  id: string;
  category: 'headache' | 'cough-cold' | 'allergies';
  order: number;
  text: string;
  type: 'single-choice' | 'multiple-choice' | 'yes-no' | 'number';
  options?: string[];
  isRedFlag?: boolean;
  redFlagAnswers?: string[];
  required: boolean;
}
