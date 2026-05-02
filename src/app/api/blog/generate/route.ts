import { NextRequest, NextResponse } from 'next/server';
import { LLMClient, Config, HeaderUtils } from 'coze-coding-dev-sdk';
import { getSupabaseClient } from '@/storage/database/supabase-client';

// 生成文章的提示词
const GENERATE_ARTICLE_PROMPT = `你是一位专业的恋爱关系和沟通技巧专家。请为"哄哄模拟器"应用的博客撰写一篇关于恋爱沟通技巧的文章。

要求：
1. 文章标题要吸引人，能引起读者兴趣
2. 内容要实用、接地气，给出具体的例子和可操作的建议
3. 文章结构要清晰，包含多个小标题
4. 使用 Markdown 格式
5. 文章长度适中，大约 1000-2000 字
6. 语气要温暖、友善，像朋友在分享经验

请从以下主题中随机选择一个（或者创造一个相关的主题）：
- 如何正确倾听伴侣的心声
- 吵架时如何控制情绪
- 如何表达自己的需求而不让对方感到被指责
- 异地恋如何维持感情温度
- 如何处理对方的负面情绪
- 怎样的道歉才是有效的
- 如何在关系中保持独立性
- 当对方说"没事"时，你应该怎么做

请严格按照以下 JSON 格式返回，不要包含任何其他内容：
{
  "title": "文章标题",
  "summary": "文章摘要，1-2句话概括文章主旨",
  "content": "文章正文内容（Markdown格式）",
  "readTime": 预计阅读分钟数,
  "coverEmoji": "合适的emoji"
}`;

export async function POST(request: NextRequest) {
  try {
    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
    const config = new Config();
    const client = new LLMClient(config, customHeaders);

    // 调用 LLM 生成文章
    const messages = [
      { role: 'user' as const, content: GENERATE_ARTICLE_PROMPT },
    ];

    let fullContent = '';
    const stream = client.stream(messages, {
      model: 'doubao-seed-1-6-251015',
      temperature: 0.9, // 较高的温度让生成更有创意
    });

    for await (const chunk of stream) {
      if (chunk.content) {
        fullContent += chunk.content.toString();
      }
    }

    // 解析 LLM 返回的 JSON
    let articleData;
    try {
      // 尝试提取 JSON 内容（可能被 markdown 代码块包裹）
      let jsonContent = fullContent.trim();
      
      // 移除可能的 markdown 代码块标记
      if (jsonContent.startsWith('```json')) {
        jsonContent = jsonContent.slice(7);
      } else if (jsonContent.startsWith('```')) {
        jsonContent = jsonContent.slice(3);
      }
      if (jsonContent.endsWith('```')) {
        jsonContent = jsonContent.slice(0, -3);
      }
      
      articleData = JSON.parse(jsonContent.trim());
    } catch (parseError) {
      console.error('Failed to parse LLM response:', fullContent);
      return NextResponse.json({ 
        error: 'AI 返回格式错误，请重试',
        rawResponse: fullContent 
      }, { status: 500 });
    }

    // 验证必要字段
    if (!articleData.title || !articleData.summary || !articleData.content) {
      return NextResponse.json({ 
        error: 'AI 返回内容不完整，请重试',
        articleData 
      }, { status: 500 });
    }

    // 保存到数据库
    const supabaseClient = getSupabaseClient();
    const { data, error } = await supabaseClient
      .from('blog_posts')
      .insert({
        title: articleData.title,
        summary: articleData.summary,
        content: articleData.content,
        author: '哄哄团队',
        read_time: articleData.readTime || 5,
        cover_emoji: articleData.coverEmoji || '📝',
      })
      .select()
      .single();

    if (error) {
      console.error('Database error:', error);
      return NextResponse.json({ error: '保存文章失败' }, { status: 500 });
    }

    return NextResponse.json({ 
      success: true,
      post: data,
      message: '文章生成成功！'
    });

  } catch (error) {
    console.error('Generate article error:', error);
    return NextResponse.json({ 
      error: '生成文章失败，请重试' 
    }, { status: 500 });
  }
}
