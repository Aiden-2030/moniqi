// 游戏类型定义

export interface SubScene {
  id: string;
  name: string;
  description: string;
  initialMood: number; // 初始心情值 (0-100)
  context: string; // AI 上下文描述
}

export interface SceneCategory {
  id: string;
  name: string;
  icon: string;
  subScenes: SubScene[];
}

export interface Character {
  id: string;
  name: string;
  description: string;
  avatar: string;
  personality: string; // 性格描述，用于 AI prompt
  ttsVoice: string; // TTS 语音 ID
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  moodChange?: number; // 这条消息带来的心情变化
}

export interface GameState {
  sceneCategory: SceneCategory | null;
  subScene: SubScene | null;
  character: Character | null;
  messages: Message[];
  currentMood: number; // 当前心情值 (0-100)
  score: number; // 总分
  round: number; // 回合数
  gameStatus: 'selecting' | 'playing' | 'success' | 'failed';
}

export interface ChatResponse {
  content: string;
  moodChange: number;
  isGameOver: boolean;
  isSuccess: boolean;
}
