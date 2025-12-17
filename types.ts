
export type CharacterType = 'Priyank' | 'Arzoo';

export interface Episode {
  id: number;
  title: string;
  context: string;
  setting: string;
  openingMessage: string;
  backgroundImage: string;
}

export interface Message {
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export interface GameState {
  currentEpisode: number;
  userCharacter: CharacterType;
  aiCharacter: CharacterType;
  messages: Message[];
  isConversationEnded: boolean;
  isTyping: boolean;
}
