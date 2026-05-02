import { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Clock, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { GenerateArticleButton } from '@/components/blog/generate-button';

export const metadata: Metadata = {
  title: '恋爱攻略',
  description: '学会哄人的艺术，让关系更美好',
};

interface BlogPost {
  id: number;
  title: string;
  summary: string;
  author: string;
  read_time: number;
  cover_emoji: string;
  created_at: string;
}

// 格式化日期
function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).replace(/\//g, '-');
}

export default async function BlogListPage() {
  // 从数据库获取文章列表
  const baseUrl = process.env.COZE_PROJECT_DOMAIN_DEFAULT || 'http://localhost:5000';
  const response = await fetch(`${baseUrl}/api/blog`, {
    cache: 'no-store',
  });
  
  const posts: BlogPost[] = [];
  if (response.ok) {
    const data = await response.json();
    posts.push(...(data.posts || []));
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8 max-w-3xl">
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
              恋爱攻略
            </h1>
            <p className="text-muted-foreground">学会哄人的艺术，让关系更美好</p>
          </div>
        </header>

        {/* 生成新文章按钮 */}
        <div className="mb-6 flex justify-center">
          <GenerateArticleButton />
        </div>

        {/* 文章列表 */}
        <div className="grid gap-4">
          {posts.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              暂无文章，点击上方按钮生成第一篇文章吧！
            </div>
          ) : (
            posts.map((post) => (
              <Link key={post.id} href={`/blog/${post.id}`}>
                <Card className="hover:shadow-lg hover:border-primary/50 transition-all duration-200 cursor-pointer">
                  <CardHeader className="pb-2">
                    <div className="flex items-start gap-4">
                      <span className="text-4xl">{post.cover_emoji}</span>
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-lg mb-2">{post.title}</CardTitle>
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {post.summary}
                        </p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <User className="w-3 h-3" />
                        <span>{post.author}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span>{post.read_time} 分钟阅读</span>
                      </div>
                      <span>{formatDate(post.created_at)}</span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))
          )}
        </div>

        {/* 页脚 */}
        <footer className="text-center py-8 text-xs text-muted-foreground">
          <p>更多恋爱技巧，持续更新中 ✨</p>
        </footer>
      </div>
    </main>
  );
}
