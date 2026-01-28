
import { ReadingContent, Level } from './types';

export const LEVEL_1_WORDS: ReadingContent[] = [
  { id: 1, text: "buku" },
  { id: 2, text: "meja" },
  { id: 3, text: "ibu" },
  { id: 4, text: "pergi" },
  { id: 5, text: "sekolah" },
  { id: 6, text: "makan" },
  { id: 7, text: "rumah" },
  { id: 8, text: "bola" }
];

export const LEVEL_2_SENTENCES: ReadingContent[] = [
  { id: 1, text: "Ibu pergi ke pasar." },
  { id: 2, text: "Budi suka membaca buku." },
  { id: 3, text: "Adik sedang bermain bola." }
];

export const LEVEL_3_PARAGRAPH: ReadingContent[] = [
  { 
    id: 1, 
    text: "Hari ini cuaca sangat cerah. Kiko ingin pergi ke taman bersama teman-teman. Mereka akan bermain ayunan dan perosotan dengan gembira." 
  }
];

export const MASCOT_EXPRESSIONS = {
  HAPPY: "https://picsum.photos/seed/kiko-happy/200/200",
  THINKING: "https://picsum.photos/seed/kiko-think/200/200",
  SAD: "https://picsum.photos/seed/kiko-sad/200/200",
  WAVE: "https://picsum.photos/seed/kiko-wave/200/200"
};
