export type Mood = 'happy' | 'curious' | 'frustrated' | 'neutral';

export interface Entry {
  id: number;
  title: string;
  summary: string;
  mood: Mood;
  tags: string[];
  createdAt: string; // full ISO timestamp
}