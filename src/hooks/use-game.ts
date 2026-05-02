'use client';

import { useState, useCallback, useRef } from 'react';
import type { SceneCategory, SubScene, Character, Message, GameState } from '@/lib/game-types';
import { moodRules, scoreRules } from '@/lib/game-config';

const initialState: GameState = {
  sceneCategory: null,
  subScene: null,
  character: null,
  messages: [],
  currentMood: 50,
  score: 0,
  round: 0,
  gameStatus: 'selecting',
};

export function useGame() {
  const [gameState, setGameState] = useState<GameState>(initialState);
  const [isStreaming, setIsStreaming] = useState(false);
  const [currentMoodChange, setCurrentMoodChange] = useState<number | undefined>();
  const abortControllerRef = useRef<AbortController | null>(null);

  // 选择场景
  const selectScene = useCallback((category: SceneCategory, subScene: SubScene) => {
    setGameState((prev) => ({
      ...prev,
      sceneCategory: category,
      subScene,
    }));
  }, []);

  // 选择角色并开始游戏
  const selectCharacter = useCallback((character: Character) => {
    if (!gameState.sceneCategory || !gameState.subScene) return;
    
    // 生成初始 AI 消息
    const initialMessage: Message = {
      id: `init-${Date.now()}`,
      role: 'assistant',
      content: getInitialMessage(gameState.sceneCategory, gameState.subScene, character),
      timestamp: new Date(),
    };

    setGameState((prev) => ({
      ...prev,
      character,
      messages: [initialMessage],
      currentMood: prev.subScene?.initialMood || 30,
      gameStatus: 'playing',
      round: 1,
    }));
  }, [gameState.sceneCategory, gameState.subScene]);

  // 生成初始消息
  const getInitialMessage = (category: SceneCategory, subScene: SubScene, character: Character): string => {
    const messages: Record<string, string[]> = {
      couple: [
        '哼，别跟我说话！气死我了！',
        '你走开！我不想理你！',
        '你根本就不懂我！',
        '算了，没什么好说的。',
      ],
      parent: [
        '你自己好好想想错哪了！',
        '我对你太失望了...',
        '你什么时候才能让我省心？',
        '你看看别人家的孩子！',
      ],
      friend: [
        '...你还有脸来找我？',
        '别理我，我现在不想说话。',
        '你根本不在乎我这个朋友！',
        '算了，当我们不认识。',
      ],
      colleague: [
        '这次的事情你自己看着办吧。',
        '我的意见你从来都不听。',
        '算了，随便你怎么样。',
        '呵呵，没什么好说的。',
      ],
    };
    
    const sceneMessages = messages[category.id] || messages.couple;
    return sceneMessages[Math.floor(Math.random() * sceneMessages.length)];
  };

  // 发送消息
  const sendMessage = useCallback(async (content: string) => {
    if (!gameState.subScene || !gameState.character || isStreaming) return;

    // 添加用户消息
    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content,
      timestamp: new Date(),
    };

    setGameState((prev) => ({
      ...prev,
      messages: [...prev.messages, userMessage],
    }));

    setIsStreaming(true);
    setCurrentMoodChange(undefined);

    // 创建 AbortController
    abortControllerRef.current = new AbortController();

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userMessage: content,
          sceneContext: gameState.subScene.context,
          personality: gameState.character.personality,
          currentMood: gameState.currentMood,
          round: gameState.round,
          conversationHistory: gameState.messages,
        }),
        signal: abortControllerRef.current.signal,
      });

      if (!response.ok) {
        throw new Error('Chat request failed');
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error('No reader available');

      const decoder = new TextDecoder();
      let aiContent = '';
      let finalMoodChange = 0;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              
              if (data.done) {
                aiContent = data.fullContent;
                finalMoodChange = data.moodChange;
              } else if (data.content) {
                // 实时更新内容（打字机效果）
                aiContent += data.content;
              }
            } catch {
              // 忽略解析错误
            }
          }
        }
      }

      // 计算新心情值
      const newMood = Math.max(
        moodRules.min,
        Math.min(moodRules.max, gameState.currentMood + finalMoodChange)
      );

      // 计算分数
      const moodScore = finalMoodChange > 0 ? finalMoodChange * scoreRules.moodIncreaseMultiplier : 0;
      const newScore = gameState.score + moodScore - scoreRules.roundPenalty;

      // 添加 AI 消息
      const aiMessage: Message = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: aiContent,
        timestamp: new Date(),
        moodChange: finalMoodChange,
      };

      setCurrentMoodChange(finalMoodChange);

      // 检查游戏结束条件
      let newStatus: GameState['gameStatus'] = 'playing';
      if (newMood >= moodRules.successThreshold) {
        newStatus = 'success';
      } else if (newMood <= moodRules.failThreshold) {
        newStatus = 'failed';
      }

      setGameState((prev) => ({
        ...prev,
        messages: [...prev.messages, aiMessage],
        currentMood: newMood,
        score: Math.max(0, newScore),
        round: prev.round + 1,
        gameStatus: newStatus,
      }));

      // 返回 AI 回复内容，用于语音播放
      return aiContent;

    } catch (error) {
      if ((error as Error).name === 'AbortError') {
        console.log('Request aborted');
      } else {
        console.error('Chat error:', error);
      }
      return null;
    } finally {
      setIsStreaming(false);
    }
  }, [gameState, isStreaming]);

  // 返回场景选择
  const goBack = useCallback(() => {
    setGameState((prev) => ({
      ...prev,
      sceneCategory: null,
      subScene: null,
      character: null,
      messages: [],
      currentMood: prev.subScene?.initialMood || 30,
      gameStatus: 'selecting',
      round: 0,
      score: 0,
    }));
  }, []);

  // 重新开始
  const restart = useCallback(() => {
    setGameState(initialState);
    setCurrentMoodChange(undefined);
  }, []);

  return {
    gameState,
    isStreaming,
    currentMoodChange,
    selectScene,
    selectCharacter,
    sendMessage,
    goBack,
    restart,
  };
}
