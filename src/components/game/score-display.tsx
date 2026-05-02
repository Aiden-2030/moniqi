'use client';

import { Trophy, Target, Timer } from 'lucide-react';

interface ScoreDisplayProps {
  score: number;
  round: number;
}

export function ScoreDisplay({ score, round }: ScoreDisplayProps) {
  return (
    <div className="flex items-center gap-4">
      <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary/10 text-primary">
        <Trophy className="w-5 h-5" />
        <span className="font-bold text-lg">{score}</span>
        <span className="text-sm">分</span>
      </div>
      <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-muted">
        <Timer className="w-4 h-4 text-muted-foreground" />
        <span className="text-sm text-muted-foreground">第 {round} 回合</span>
      </div>
    </div>
  );
}
