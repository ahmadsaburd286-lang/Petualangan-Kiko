
export enum Level {
  WORDS = 1,
  SENTENCES = 2,
  PARAGRAPH = 3,
  FINISHED = 4
}

export interface StudentProfile {
  name: string;
  className: string;
  parentName: string;
}

export interface AssessmentResult {
  level: Level;
  accuracy: number;
  feedback: string;
  passed: boolean;
  transcription: string;
}

export interface ReadingContent {
  id: number;
  text: string;
}

export enum Proficiency {
  MAHIR = 'Mahir',
  CAKAP = 'Cakap',
  BIMBINGAN = 'Perlu Bimbingan'
}
