import { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: '排行榜',
  description: '查看哄哄模拟器的高手排行榜',
};

export default function LeaderboardPage() {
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
            <h1 className="text-3xl font-bold bg-gradient-to-r from-amber-400 to-orange-500 bg-clip-text text-transparent mb-2">
              排行榜
            </h1>
            <p className="text-muted-foreground">查看哄哄高手的排名</p>
          </div>
        </header>

        {/* 占位内容 */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-12 text-center">
          <div className="text-6xl mb-4">🏆</div>
          <h2 className="text-xl font-bold mb-2">排行榜功能开发中</h2>
          <p className="text-muted-foreground">
            我们正在努力开发排行榜功能，敬请期待！
          </p>
        </div>

        {/* 页脚 */}
        <footer className="text-center py-8 text-xs text-muted-foreground">
          <p>更多功能，持续更新中 ✨</p>
        </footer>
      </div>
    </main>
  );
}
