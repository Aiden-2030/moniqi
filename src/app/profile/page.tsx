'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Trophy, Calendar, Target, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/auth-context';
import { Loader2 } from 'lucide-react';

interface GameRecord {
  id: number;
  user_id: number;
  scenario: string;
  final_score: number;
  result: string;
  played_at: string;
}

export default function ProfilePage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [records, setRecords] = useState<GameRecord[]>([]);
  const [loading, setLoading] = useState(true);

  // 未登录用户重定向到登录页
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [authLoading, user, router]);

  // 加载游戏记录
  useEffect(() => {
    const fetchRecords = async () => {
      if (!user) return;

      try {
        const response = await fetch(`/api/game/records?userId=${user.id}`);
        const data = await response.json();

        if (data.success) {
          setRecords(data.records);
        }
      } catch (error) {
        console.error('获取游戏记录失败:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchRecords();
  }, [user]);

  // 格式化日期
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).replace(/\//g, '-');
  };

  // 计算统计数据
  const totalGames = records.length;
  const successGames = records.filter(r => r.result === '通关').length;
  const successRate = totalGames > 0 ? Math.round((successGames / totalGames) * 100) : 0;
  const avgScore = totalGames > 0 
    ? Math.round(records.reduce((sum, r) => sum + r.final_score, 0) / totalGames) 
    : 0;

  if (authLoading || !user) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        {/* 头部 */}
        <header className="mb-8">
          <Link href="/">
            <Button variant="ghost" className="mb-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              返回首页
            </Button>
          </Link>
          <div className="text-center">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-pink-500 to-purple-500 bg-clip-text text-transparent mb-2">
              个人中心
            </h1>
            <p className="text-muted-foreground">欢迎，{user.username}</p>
          </div>
        </header>

        {/* 统计数据 */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center">
                <TrendingUp className="w-8 h-8 text-pink-500 mb-2" />
                <div className="text-2xl font-bold">{totalGames}</div>
                <div className="text-xs text-muted-foreground">总场次</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center">
                <Trophy className="w-8 h-8 text-amber-500 mb-2" />
                <div className="text-2xl font-bold">{successRate}%</div>
                <div className="text-xs text-muted-foreground">通关率</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center">
                <Target className="w-8 h-8 text-green-500 mb-2" />
                <div className="text-2xl font-bold">{avgScore}</div>
                <div className="text-xs text-muted-foreground">平均分</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center">
                <Trophy className="w-8 h-8 text-amber-400 mb-2" />
                <div className="text-2xl font-bold">{successGames}</div>
                <div className="text-xs text-muted-foreground">通关次数</div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 游戏记录列表 */}
        <div className="mb-4">
          <h2 className="text-lg font-bold mb-4">游戏记录</h2>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : records.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <div className="text-6xl mb-4">🎮</div>
              <h3 className="text-lg font-bold mb-2">还没有游戏记录</h3>
              <p className="text-muted-foreground mb-4">快去开始你的第一局游戏吧！</p>
              <Link href="/">
                <Button className="bg-gradient-to-r from-pink-500 to-purple-500">
                  开始游戏
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {records.map((record) => (
              <Card key={record.id} className="hover:shadow-md transition-shadow">
                <CardContent className="py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-lg ${record.result === '通关' ? 'text-green-500' : 'text-red-500'}`}>
                          {record.result === '通关' ? '🎉' : '😢'}
                        </span>
                        <span className="font-medium">{record.scenario}</span>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          <span>{formatDate(record.played_at)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="text-right">
                        <div className="text-lg font-bold text-primary">{record.final_score}</div>
                        <div className="text-xs text-muted-foreground">分</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* 页脚 */}
        <footer className="text-center py-8 text-xs text-muted-foreground">
          <p>持续练习，成为哄人高手 ✨</p>
        </footer>
      </div>
    </main>
  );
}
