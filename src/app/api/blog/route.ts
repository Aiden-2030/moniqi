import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

// 获取博客列表
export async function GET(request: NextRequest) {
  const client = getSupabaseClient();
  
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  
  // 获取单篇文章
  if (id) {
    const { data, error } = await client
      .from('blog_posts')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    
    if (!data) {
      return NextResponse.json({ error: '文章不存在' }, { status: 404 });
    }
    
    return NextResponse.json({ post: data });
  }
  
  // 获取文章列表
  const { data, error } = await client
    .from('blog_posts')
    .select('id, title, summary, author, read_time, cover_emoji, created_at')
    .order('created_at', { ascending: false });
  
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  
  return NextResponse.json({ posts: data });
}

// 创建新文章
export async function POST(request: NextRequest) {
  const client = getSupabaseClient();
  
  const body = await request.json();
  const { title, summary, content, author, readTime, coverEmoji } = body;
  
  if (!title || !summary || !content) {
    return NextResponse.json({ error: '缺少必要字段' }, { status: 400 });
  }
  
  const { data, error } = await client
    .from('blog_posts')
    .insert({
      title,
      summary,
      content,
      author: author || '哄哄团队',
      read_time: readTime || 5,
      cover_emoji: coverEmoji || '📝',
    })
    .select()
    .single();
  
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  
  return NextResponse.json({ post: data });
}
