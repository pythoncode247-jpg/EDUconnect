export interface Topic {
  id: string;
  title: string;
  isCompleted: boolean;
}

export interface Subject {
  id: string;
  title: string;
  targetDate: string;
  totalHours: number;
  studiedHours: number;
  topics: Topic[];
  color: string;
}

export type Theme = 'light' | 'dark';
