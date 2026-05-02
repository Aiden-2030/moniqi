'use client';

import { Sparkles, Loader2 } from 'lucide-react';
import { useState } from 'react';

export function GenerateArticleButton() {
  const [isGenerating, setIsGenerating] = useState(false);

  const handleClick = async () => {
    if (!confirm('确定要生成一篇新的恋爱沟通技巧文章吗？\n\nAI 将自动创作一篇新文章并保存到数据库。')) {
      return;
    }

    setIsGenerating(true);

    try {
      const response = await fetch('/api/blog/generate', {
        method: 'POST',
      });

      const data = await response.json();

      if (response.ok && data.success) {
        alert(`文章生成成功！\n\n标题：${data.post.title}`);
        window.location.reload();
      } else {
        alert(`生成失败：${data.error || '未知错误'}`);
      }
    } catch (error) {
      console.error('Generate error:', error);
      alert('生成失败，请重试');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <button
      onClick={handleClick}
      disabled={isGenerating}
      className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-pink-500 to-purple-500 text-white text-sm font-medium hover:opacity-90 transition-opacity shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {isGenerating ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin" />
          正在生成...
        </>
      ) : (
        <>
          <Sparkles className="w-4 h-4" />
          AI 生成新文章
        </>
      )}
    </button>
  );
}
