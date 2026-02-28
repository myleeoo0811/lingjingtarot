
export enum CardOrientation {
  UPRIGHT = '正位',
  REVERSED = '逆位'
}

export interface TarotCardData {
  id: string;
  name: string;
  suit?: string;
  value: string;
  image: string;
}

export interface SelectedCard {
  card: TarotCardData;
  orientation: CardOrientation;
  isRevealed: boolean;
}

export type AppStage = 'input' | 'shuffling' | 'selecting' | 'reading';

export interface HistoryEntry {
  id: string;
  question: string;
  cards: SelectedCard[];
  answer: string;
  timestamp: number;
}
