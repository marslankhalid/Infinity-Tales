export interface InventoryUpdate {
  add: string[];
  remove: string[];
}

export interface StoryNode {
  narrative: string;
  choices: string[];
  inventoryUpdate?: InventoryUpdate;
  questUpdate?: string;
  imagePrompt: string;
}

export interface GameState {
  history: { text: string; role: 'user' | 'model' }[];
  inventory: string[];
  currentQuest: string;
  currentImage: string | null; // Base64
  isLoading: boolean;
  isGeneratingImage: boolean;
  gameOver: boolean;
  theme: string;
}

export type ImageSize = '1K' | '2K' | '4K';

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}