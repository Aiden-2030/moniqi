import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

export async function POST(request: NextRequest) {
  try {
    const supabase = getSupabaseClient();
    const body = await request.json();
    const { userId, scenario, finalScore, result } = body;

    // 验证输入
    if (!userId || !scenario || finalScore === undefined || !result) {
      return NextResponse.json(
        { success: false, error: '缺少必要参数' },
        { status: 400 }
      );
    }

    // 保存游戏记录
    const { data, error } = await supabase
      .from('game_records')
      .insert({
        user_id: userId,
        scenario,
        final_score: finalScore,
        result,
      })
      .select('id')
      .single();

    if (error) {
      console.error('保存游戏记录错误:', error);
      return NextResponse.json(
        { success: false, error: '保存失败' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      recordId: data.id,
      message: '游戏记录已保存',
    });
  } catch (error) {
    console.error('保存游戏记录错误:', error);
    return NextResponse.json(
      { success: false, error: '服务器错误' },
      { status: 500 }
    );
  }
}
