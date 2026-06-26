export interface Answer {
  text: string;
  isPlayful?: boolean; // If true, this button will run away, shake, or change text on hover/click!
  playfulMessages?: string[]; // Custom tooltips when trying to select this
  icon?: string; // Lucide icon name to display beside/before the text
}

export interface Question {
  id: number;
  text: string;
  answers: Answer[];
  backgroundTheme?: string; // Optional custom gradient color scheme for this question
  icon?: string; // Optional Lucide icon name to replace standard question emojis
}

export type ScreenState = 'opening' | 'questions' | 'loading' | 'final' | 'success' | 'gallery';
