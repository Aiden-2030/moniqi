'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Mic, MicOff, Send, Volume2, VolumeX, Loader2, Radio } from 'lucide-react';
import type { Character, Message, SceneCategory, SubScene } from '@/lib/game-types';
import { MoodIndicator } from './mood-indicator';
import { ScoreDisplay } from './score-display';
import { moodRules } from '@/lib/game-config';

interface ChatInterfaceProps {
  sceneCategory: SceneCategory;
  subScene: SubScene;
  character: Character;
  messages: Message[];
  currentMood: number;
  score: number;
  round: number;
  isStreaming: boolean;
  onSendMessage: (message: string) => Promise<string | null>;
  onStartVoiceRecord: () => Promise<void>;
  onStopVoiceRecord: () => Promise<void>;
  isRecording: boolean;
  currentMoodChange?: number;
  autoPlayVoice?: boolean; // 是否自动播放AI语音
}

export function ChatInterface({
  sceneCategory,
  subScene,
  character,
  messages,
  currentMood,
  score,
  round,
  isStreaming,
  onSendMessage,
  onStartVoiceRecord,
  onStopVoiceRecord,
  isRecording,
  currentMoodChange,
  autoPlayVoice = false,
}: ChatInterfaceProps) {
  const [input, setInput] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceMode, setVoiceMode] = useState(false); // 语音对话模式
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const lastAiMessageRef = useRef<string>('');

  // 自动滚动到底部
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // 自动播放最新AI消息
  useEffect(() => {
    if (autoPlayVoice && messages.length > 0) {
      const lastMessage = messages[messages.length - 1];
      if (lastMessage.role === 'assistant' && lastMessage.content !== lastAiMessageRef.current) {
        lastAiMessageRef.current = lastMessage.content;
        handleSpeak(lastMessage.content);
      }
    }
  }, [messages, autoPlayVoice]);

  const handleSend = useCallback(async () => {
    if (input.trim() && !isStreaming) {
      const aiResponse = await onSendMessage(input.trim());
      setInput('');
      // 如果是语音模式，自动播放AI回复
      if (voiceMode && aiResponse) {
        handleSpeak(aiResponse);
      }
    }
  }, [input, isStreaming, onSendMessage, voiceMode]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    },
    [handleSend]
  );

  const handleVoiceToggle = useCallback(async () => {
    if (isRecording) {
      await onStopVoiceRecord();
    } else {
      await onStartVoiceRecord();
    }
  }, [isRecording, onStartVoiceRecord, onStopVoiceRecord]);

  const handleVoiceModeToggle = useCallback(() => {
    setVoiceMode((prev) => !prev);
  }, []);

  const handleSpeak = useCallback(
    async (text: string) => {
      if (isSpeaking) return;
      
      setIsSpeaking(true);
      try {
        const response = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text, voice: character.ttsVoice }),
        });
        
        if (response.ok) {
          const { audioUrl } = await response.json();
          if (audioUrl) {
            const audio = new Audio(audioUrl);
            audio.onended = () => setIsSpeaking(false);
            audio.onerror = () => setIsSpeaking(false);
            audio.play();
          } else {
            // 本地开发模式：没有真实音频，模拟播放
            console.log('本地开发模式：语音合成不可用');
            // 模拟播放延迟
            setTimeout(() => setIsSpeaking(false), 1000);
          }
        } else {
          setIsSpeaking(false);
        }
      } catch (error) {
        console.error('TTS error:', error);
        setIsSpeaking(false);
      }
    },
    [isSpeaking, character.ttsVoice]
  );

  // 停止语音播放
  const stopSpeaking = useCallback(() => {
    // 简单实现：设置状态，实际音频会在播放完毕后停止
    setIsSpeaking(false);
  }, []);

  return (
    <div className="flex flex-col h-full">
      {/* 头部信息 */}
      <div className="flex items-center justify-between p-4 border-b bg-card">
        <div className="flex items-center gap-3">
          <Avatar className="w-12 h-12 text-2xl bg-primary/10">
            <AvatarFallback>{character.avatar}</AvatarFallback>
          </Avatar>
          <div>
            <h3 className="font-semibold">{character.name}</h3>
            <p className="text-sm text-muted-foreground">{sceneCategory.name} · {subScene.name}</p>
          </div>
        </div>
        <ScoreDisplay score={score} round={round} />
      </div>

      {/* 心情值显示 */}
      <div className="px-4 py-3 bg-muted/50">
        <MoodIndicator mood={currentMood} maxMood={moodRules.max} />
        {currentMoodChange !== undefined && currentMoodChange !== 0 && (
          <div
            className={`text-center text-sm font-medium mt-1 ${
              currentMoodChange > 0 ? 'text-green-600' : 'text-red-600'
            }`}
          >
            {currentMoodChange > 0 ? '+' : ''}
            {currentMoodChange} 心情值
          </div>
        )}
      </div>

      {/* 消息列表 */}
      <ScrollArea className="flex-1 p-4" ref={scrollRef}>
        <div className="flex flex-col gap-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex gap-3 ${message.role === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <Avatar
                className={`w-8 h-8 ${message.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-primary/10'}`}
              >
                <AvatarFallback className="text-sm">
                  {message.role === 'user' ? '我' : character.avatar}
                </AvatarFallback>
              </Avatar>
              <div
                className={`flex flex-col gap-1 max-w-[75%] ${message.role === 'user' ? 'items-end' : ''}`}
              >
                <div
                  className={`px-4 py-2 rounded-2xl ${
                    message.role === 'user'
                      ? 'bg-primary text-primary-foreground rounded-tr-sm'
                      : 'bg-muted rounded-tl-sm'
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                </div>
                {message.role === 'assistant' && !voiceMode && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-fit h-6 px-2"
                    onClick={() => handleSpeak(message.content)}
                    disabled={isSpeaking}
                  >
                    {isSpeaking ? (
                      <VolumeX className="w-3 h-3" />
                    ) : (
                      <Volume2 className="w-3 h-3" />
                    )}
                    <span className="text-xs ml-1">朗读</span>
                  </Button>
                )}
              </div>
            </div>
          ))}
          {isStreaming && (
            <div className="flex gap-3">
              <Avatar className="w-8 h-8 bg-primary/10">
                <AvatarFallback className="text-sm">{character.avatar}</AvatarFallback>
              </Avatar>
              <div className="bg-muted px-4 py-2 rounded-2xl rounded-tl-sm">
                <div className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="text-sm text-muted-foreground">正在输入...</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* 输入区域 */}
      <div className="p-4 border-t bg-card">
        {/* 语音模式指示器 */}
        {voiceMode && (
          <div className="flex items-center justify-center gap-2 mb-3 py-2 px-3 rounded-lg bg-primary/10 text-primary">
            <Radio className="w-4 h-4 animate-pulse" />
            <span className="text-sm font-medium">语音对话模式已开启</span>
          </div>
        )}
        
        <div className="flex gap-2">
          {/* 语音对话模式开关 */}
          <Button
            variant={voiceMode ? 'default' : 'outline'}
            size="icon"
            onClick={handleVoiceModeToggle}
            disabled={isStreaming}
            title={voiceMode ? '关闭语音对话模式' : '开启语音对话模式'}
          >
            <Radio className={`w-4 h-4 ${voiceMode ? 'animate-pulse' : ''}`} />
          </Button>
          
          {/* 语音输入按钮 */}
          <Button
            variant={isRecording ? 'destructive' : 'outline'}
            size="icon"
            onClick={handleVoiceToggle}
            disabled={isStreaming}
            title={isRecording ? '停止录音' : '开始语音输入'}
          >
            {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </Button>
          
          {/* 文本输入 */}
          <Textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={isRecording ? '正在录音...' : '输入你想说的话...'}
            disabled={isStreaming || isRecording}
            className="min-h-[44px] max-h-[120px] resize-none"
            rows={1}
          />
          
          {/* 发送按钮 */}
          <Button onClick={handleSend} disabled={!input.trim() || isStreaming || isRecording}>
            <Send className="w-4 h-4" />
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-2 text-center">
          💡 提示：点击 📻 开启语音对话模式，AI 回复会自动播放语音
        </p>
      </div>
    </div>
  );
}
