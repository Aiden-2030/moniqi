'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { SceneSelector } from '@/components/game/scene-selector';
import { CharacterSelector } from '@/components/game/character-selector';
import { ChatInterface } from '@/components/game/chat-interface';
import { GameResult } from '@/components/game/game-result';
import { useGame } from '@/hooks/use-game';
import { useVoice } from '@/hooks/use-voice';
import type { SceneCategory, SubScene, Character } from '@/lib/game-types';
import { Heart, MessageCircle, Sparkles, BookOpen, Trophy } from 'lucide-react';
import Link from 'next/link';

type Step = 'scene' | 'character' | 'game';

export default function Home() {
  const [step, setStep] = useState<Step>('scene');
  const [voiceMode, setVoiceMode] = useState(false);
  const pendingVoiceMessageRef = useRef<string>('');
  
  const {
    gameState,
    isStreaming,
    currentMoodChange,
    selectScene,
    selectCharacter,
    sendMessage,
    goBack,
    restart,
  } = useGame();

  // 处理语音识别结果
  const handleVoiceResult = useCallback((text: string) => {
    if (text && gameState.gameStatus === 'playing') {
      pendingVoiceMessageRef.current = text;
    }
  }, [gameState.gameStatus]);

  const { isRecording, startRecording, stopRecording } = useVoice({
    onResult: handleVoiceResult,
  });

  // 当语音识别完成且有消息时，自动发送
  useEffect(() => {
    if (pendingVoiceMessageRef.current && !isRecording && !isStreaming) {
      const message = pendingVoiceMessageRef.current;
      pendingVoiceMessageRef.current = '';
      sendMessage(message);
    }
  }, [isRecording, isStreaming, sendMessage]);

  // 选择场景
  const handleSelectScene = useCallback((category: SceneCategory, subScene: SubScene) => {
    selectScene(category, subScene);
    setStep('character');
  }, [selectScene]);

  // 选择角色
  const handleSelectCharacter = useCallback((character: Character) => {
    selectCharacter(character);
    setStep('game');
  }, [selectCharacter]);

  // 返回
  const handleGoBack = useCallback(() => {
    goBack();
    setStep('scene');
  }, [goBack]);

  // 重新开始
  const handleRestart = useCallback(() => {
    restart();
    setStep('scene');
    setVoiceMode(false);
  }, [restart]);

  // 发送消息并处理语音模式
  const handleSendMessage = useCallback(async (message: string): Promise<string | null> => {
    const result = await sendMessage(message);
    // 如果是语音模式，返回结果给 ChatInterface 处理
    return result ?? null;
  }, [sendMessage]);

  return (
    <main className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-6 max-w-2xl min-h-screen flex flex-col">
        {/* 标题 */}
        <header className="text-center mb-6">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Heart className="w-8 h-8 text-pink-500 animate-pulse" />
            <h1 className="text-3xl font-bold bg-gradient-to-r from-pink-500 to-purple-500 bg-clip-text text-transparent">
              哄哄模拟器
            </h1>
            <Sparkles className="w-6 h-6 text-purple-500" />
          </div>
          <p className="text-muted-foreground mb-4">练习哄人的艺术，成为沟通高手！</p>
          
          {/* 功能入口 */}
          <div className="flex items-center justify-center gap-3 mb-4">
            <Link href="/blog">
              <button className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-pink-500 to-purple-500 text-white text-sm font-medium hover:opacity-90 transition-opacity shadow-md">
                <BookOpen className="w-4 h-4" />
                恋爱攻略
              </button>
            </Link>
            <Link href="/leaderboard">
              <button className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-white text-sm font-medium hover:opacity-90 transition-opacity shadow-md">
                <Trophy className="w-4 h-4" />
                排行榜
              </button>
            </Link>
          </div>
        </header>

        {/* 主要内容区域 */}
        <div className="flex-1 flex flex-col">
          {step === 'scene' && (
            <div className="flex-1 flex items-center justify-center">
              <div className="w-full">
                <SceneSelector onSelect={handleSelectScene} />
                <div className="mt-6 text-center">
                  <p className="text-sm text-muted-foreground mb-3">
                    选择场景类型后，再选择具体的吵架场景
                  </p>
                  <div className="flex items-center justify-center gap-6 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <MessageCircle className="w-4 h-4" />
                      <span>文字/语音对话</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Heart className="w-4 h-4" />
                      <span>情绪实时反馈</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 'character' && gameState.sceneCategory && gameState.subScene && (
            <div className="flex-1 flex items-center justify-center">
              <CharacterSelector
                sceneCategory={gameState.sceneCategory}
                subScene={gameState.subScene}
                onSelect={handleSelectCharacter}
                onBack={() => setStep('scene')}
              />
            </div>
          )}

          {step === 'game' && gameState.sceneCategory && gameState.subScene && gameState.character && (
            <div className="flex-1 flex flex-col rounded-2xl border bg-card shadow-lg overflow-hidden min-h-[500px]">
              <ChatInterface
                sceneCategory={gameState.sceneCategory}
                subScene={gameState.subScene}
                character={gameState.character}
                messages={gameState.messages}
                currentMood={gameState.currentMood}
                score={gameState.score}
                round={gameState.round}
                isStreaming={isStreaming}
                onSendMessage={handleSendMessage}
                onStartVoiceRecord={startRecording}
                onStopVoiceRecord={stopRecording}
                isRecording={isRecording}
                currentMoodChange={currentMoodChange}
                autoPlayVoice={voiceMode}
              />
            </div>
          )}
        </div>

        {/* 游戏结束弹窗 */}
        {(gameState.gameStatus === 'success' || gameState.gameStatus === 'failed') &&
          gameState.sceneCategory &&
          gameState.subScene &&
          gameState.character && (
            <GameResult
              isSuccess={gameState.gameStatus === 'success'}
              score={gameState.score}
              round={gameState.round}
              sceneCategory={gameState.sceneCategory}
              subScene={gameState.subScene}
              character={gameState.character}
              finalMood={gameState.currentMood}
              onRestart={handleRestart}
            />
          )}

        {/* 页脚 */}
        <footer className="text-center py-3 text-xs text-muted-foreground">
          <p>学会哄人，让关系更美好 ✨</p>
        </footer>
      </div>
    </main>
  );
}
