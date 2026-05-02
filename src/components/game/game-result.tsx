'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Trophy, RotateCcw, Star, Target, Clock } from 'lucide-react';
import { useAuth } from '@/contexts/auth-context';
import type { Character, SceneCategory, SubScene } from '@/lib/game-types';

interface GameResultProps {
  isSuccess: boolean;
  score: number;
  round: number;
  sceneCategory: SceneCategory;
  subScene: SubScene;
  character: Character;
  finalMood: number;
  onRestart: () => void;
}

export function GameResult({
  isSuccess,
  score,
  round,
  sceneCategory,
  subScene,
  character,
  finalMood,
  onRestart,
}: GameResultProps) {
  const [showConfetti, setShowConfetti] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const { user } = useAuth();

  // 保存游戏记录
  useEffect(() => {
    const saveRecord = async () => {
      if (!user) {
        // 未登录用户
        setToastMessage('登录后可保存你的游戏记录');
        setShowToast(true);
        return;
      }

      // 已登录用户，保存记录
      try {
        const scenario = `${sceneCategory.name} · ${subScene.name}`;
        const result = isSuccess ? '通关' : '失败';

        const response = await fetch('/api/game/record', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: user.id,
            scenario,
            finalScore: score,
            result,
          }),
        });

        const data = await response.json();

        if (data.success) {
          setToastMessage('您的游戏记录已经保存');
        } else {
          setToastMessage('记录保存失败');
        }
      } catch {
        setToastMessage('记录保存失败');
      }

      setShowToast(true);
    };

    saveRecord();
  }, [user, score, isSuccess, sceneCategory.name, subScene.name]);

  useEffect(() => {
    if (isSuccess) {
      setShowConfetti(true);
      const timer = setTimeout(() => setShowConfetti(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [isSuccess]);

  useEffect(() => {
    if (showToast) {
      const timer = setTimeout(() => setShowToast(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [showToast]);

  const getResultMessage = () => {
    if (isSuccess) {
      return {
        title: '恭喜你，哄人成功！',
        subtitle: `${character.avatar} ${character.name}已经原谅你了`,
        emoji: '🎉',
      };
    }
    return {
      title: '很遗憾，哄人失败',
      subtitle: `${character.avatar} ${character.name}更生气了...`,
      emoji: '😢',
    };
  };

  const result = getResultMessage();

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-50">
      {showConfetti && (
        <div className="fixed inset-0 pointer-events-none overflow-hidden">
          {[...Array(50)].map((_, i) => (
            <div
              key={i}
              className="absolute animate-fall"
              style={{
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 2}s`,
                animationDuration: `${2 + Math.random() * 2}s`,
              }}
            >
              {['🎉', '🎊', '✨', '⭐', '💖'][Math.floor(Math.random() * 5)]}
            </div>
          ))}
        </div>
      )}

      <Card className="w-full max-w-md mx-4 shadow-2xl">
        <CardHeader className="text-center pb-2">
          <div className="text-6xl mb-4">{result.emoji}</div>
          <CardTitle className="text-2xl">{result.title}</CardTitle>
          <p className="text-muted-foreground">{result.subtitle}</p>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* 分数展示 */}
          <div className="flex justify-center">
            <div className="flex items-center gap-2 px-6 py-3 rounded-full bg-primary/10">
              <Trophy className="w-6 h-6 text-primary" />
              <span className="text-3xl font-bold text-primary">{score}</span>
              <span className="text-muted-foreground">分</span>
            </div>
          </div>

          {/* 统计数据 */}
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="flex flex-col items-center gap-1">
              <div className="flex items-center gap-1 text-muted-foreground">
                <Target className="w-4 h-4" />
              </div>
              <span className="font-semibold">{finalMood}</span>
              <span className="text-xs text-muted-foreground">最终心情</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <div className="flex items-center gap-1 text-muted-foreground">
                <Clock className="w-4 h-4" />
              </div>
              <span className="font-semibold">{round}</span>
              <span className="text-xs text-muted-foreground">总回合</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <div className="flex items-center gap-1 text-muted-foreground">
                <Star className="w-4 h-4" />
              </div>
              <span className="font-semibold">{sceneCategory.icon}</span>
              <span className="text-xs text-muted-foreground">场景</span>
            </div>
          </div>

          {/* 场景信息 */}
          <div className="text-center p-3 rounded-lg bg-muted">
            <p className="text-sm text-muted-foreground">
              场景：{sceneCategory.name} · {subScene.name}
            </p>
          </div>

          {/* 评价 */}
          <div className="text-center p-4 rounded-lg bg-muted">
            {isSuccess ? (
              <p className="text-sm">
                你展现出了优秀的沟通技巧！能够理解对方感受并真诚表达，这是维持良好关系的关键。
              </p>
            ) : (
              <p className="text-sm">
                没关系，哄人是一门艺术。试试更多倾听对方的感受，用更温和的方式表达你的想法。
              </p>
            )}
          </div>

          {/* 按钮 */}
          <div className="flex gap-3">
            <Button variant="outline" className="flex-1" onClick={onRestart}>
              <RotateCcw className="w-4 h-4 mr-2" />
              再来一局
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Toast 提示 */}
      {showToast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[100] animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="px-4 py-3 rounded-lg bg-gray-900 text-white text-sm shadow-lg">
            {toastMessage}
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes fall {
          0% {
            transform: translateY(-100vh) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(100vh) rotate(720deg);
            opacity: 0;
          }
        }
        .animate-fall {
          animation: fall 3s linear forwards;
        }
      `}</style>
    </div>
  );
}
