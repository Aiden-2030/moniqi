'use client';

import { useMemo } from 'react';
import { Progress } from '@/components/ui/progress';

interface MoodIndicatorProps {
  mood: number;
  maxMood?: number;
}

export function MoodIndicator({ mood, maxMood = 100 }: MoodIndicatorProps) {
  const percentage = useMemo(() => {
    return Math.min(100, Math.max(0, (mood / maxMood) * 100));
  }, [mood, maxMood]);

  const moodEmoji = useMemo(() => {
    if (percentage >= 80) return '😄';
    if (percentage >= 60) return '🙂';
    if (percentage >= 40) return '😐';
    if (percentage >= 20) return '😕';
    return '😢';
  }, [percentage]);

  const moodText = useMemo(() => {
    if (percentage >= 80) return '很开心';
    if (percentage >= 60) return '心情好转';
    if (percentage >= 40) return '还在生气';
    if (percentage >= 20) return '很生气';
    return '气炸了';
  }, [percentage]);

  const moodColor = useMemo(() => {
    if (percentage >= 60) return 'bg-green-500';
    if (percentage >= 30) return 'bg-yellow-500';
    return 'bg-red-500';
  }, [percentage]);

  return (
    <div className="flex flex-col gap-2 p-4 rounded-xl bg-card border shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{moodEmoji}</span>
          <span className="font-medium">{moodText}</span>
        </div>
        <span className="text-sm text-muted-foreground">
          {mood}/{maxMood}
        </span>
      </div>
      <Progress value={percentage} className="h-3" />
      <style jsx global>{`
        .progress-bar {
          background-color: ${percentage >= 60 ? '#22c55e' : percentage >= 30 ? '#eab308' : '#ef4444'};
        }
      `}</style>
    </div>
  );
}
