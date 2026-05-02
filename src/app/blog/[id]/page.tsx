import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Clock, User, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface BlogDetailPageProps {
  params: Promise<{ id: string }>;
}

// 生成元数据
export async function generateMetadata({ params }: BlogDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const baseUrl = process.env.COZE_PROJECT_DOMAIN_DEFAULT || 'http://localhost:5000';
  
  try {
    const response = await fetch(`${baseUrl}/api/blog?id=${id}`, {
      cache: 'no-store',
    });
    
    if (response.ok) {
      const { post } = await response.json();
      if (post) {
        return {
          title: post.title,
          description: post.summary,
        };
      }
    }
  } catch {
    // ignore
  }

  return {
    title: '文章不存在',
  };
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

export default async function BlogDetailPage({ params }: BlogDetailPageProps) {
  const { id } = await params;
  const baseUrl = process.env.COZE_PROJECT_DOMAIN_DEFAULT || 'http://localhost:5000';
  
  let post = null;
  
  try {
    const response = await fetch(`${baseUrl}/api/blog?id=${id}`, {
      cache: 'no-store',
    });
    
    if (response.ok) {
      const data = await response.json();
      post = data.post;
    }
  } catch (error) {
    console.error('Failed to fetch post:', error);
  }

  if (!post) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        {/* 返回按钮 */}
        <Link href="/blog">
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            返回列表
          </Button>
        </Link>

        {/* 文章头部 */}
        <header className="mb-8">
          <div className="text-6xl mb-4">{post.cover_emoji}</div>
          <h1 className="text-2xl font-bold mb-4">{post.title}</h1>
          <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
            <div className="flex items-center gap-1">
              <User className="w-4 h-4" />
              <span>{post.author}</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              <span>{post.read_time} 分钟阅读</span>
            </div>
            <span>{formatDate(post.created_at)}</span>
          </div>
        </header>

        {/* 文章内容 */}
        <article className="prose prose-pink dark:prose-invert max-w-none">
          <div 
            className="blog-content"
            dangerouslySetInnerHTML={{ __html: markdownToHtml(post.content) }}
          />
        </article>

        {/* 底部导航 */}
        <footer className="mt-12 pt-8 border-t">
          <div className="flex justify-between items-center">
            <Link href="/blog">
              <Button variant="outline">
                <ArrowLeft className="w-4 h-4 mr-2" />
                查看更多文章
              </Button>
            </Link>
            <Link href="/">
              <Button variant="ghost">
                回到首页
              </Button>
            </Link>
          </div>
        </footer>
      </div>
    </main>
  );
}

// 简单的 Markdown 转 HTML
function markdownToHtml(markdown: string): string {
  return markdown
    // 标题
    .replace(/^## (.*$)/gim, '<h2 class="text-xl font-bold mt-8 mb-4 text-foreground">$1</h2>')
    .replace(/^### (.*$)/gim, '<h3 class="text-lg font-semibold mt-6 mb-3 text-foreground">$1</h3>')
    // 粗体
    .replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-foreground">$1</strong>')
    // 列表项
    .replace(/^- (.*?)$/gim, '<li class="ml-4 my-1">$1</li>')
    // 有序列表
    .replace(/^\d+\. (.*?)$/gim, '<li class="ml-4 my-1">$1</li>')
    // 引用
    .replace(/^> (.*?)$/gim, '<blockquote class="border-l-4 border-primary pl-4 my-4 italic text-muted-foreground">$1</blockquote>')
    // 行内代码
    .replace(/`([^`]+)`/g, '<code class="px-1.5 py-0.5 bg-muted rounded text-sm">$1</code>')
    // 分隔线
    .replace(/^---$/gim, '<hr class="my-8 border-border" />')
    // 段落（需要在最后处理）
    .replace(/\n\n/g, '</p><p class="my-4 leading-relaxed">')
    // 换行
    .replace(/\n/g, '<br />')
    // 包裹段落
    .replace(/^/, '<p class="my-4 leading-relaxed">')
    .replace(/$/, '</p>')
    // 清理多余的空段落
    .replace(/<p class="my-4 leading-relaxed"><\/p>/g, '')
    .replace(/<p class="my-4 leading-relaxed"><br \/><\/p>/g, '');
}
