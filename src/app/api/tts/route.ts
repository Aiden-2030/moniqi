import { NextRequest, NextResponse } from 'next/server';
import { TTSClient, Config, HeaderUtils } from 'coze-coding-dev-sdk';

// 检查是否在本地开发环境
function isLocalDevelopment(): boolean {
  return !process.env.COZE_PROJECT_ENV || process.env.COZE_PROJECT_ENV !== 'PROD';
}

export async function POST(request: NextRequest) {
  try {
    const { text, voice } = await request.json();

    if (!text) {
      return NextResponse.json({ error: '缺少文本内容' }, { status: 400 });
    }

    // 本地开发环境：返回模拟音频（空音频）
    if (isLocalDevelopment()) {
      console.log('使用本地模拟 TTS 响应');
      return NextResponse.json({ 
        audioUrl: null, // 本地环境不提供真实音频
        audioSize: 0,
        message: '本地开发模式，语音合成功能不可用'
      });
    }

    // 生产环境使用真实的 TTS
    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
    const config = new Config();
    const client = new TTSClient(config, customHeaders);

    const response = await client.synthesize({
      uid: 'honghong-game',
      text,
      speaker: voice || 'zh_female_xiaohe_uranus_bigtts',
      audioFormat: 'mp3',
      sampleRate: 24000,
    });

    return NextResponse.json({ 
      audioUrl: response.audioUri,
      audioSize: response.audioSize 
    });
  } catch (error) {
    console.error('TTS API error:', error);
    
    // 出错时也返回模拟响应
    return NextResponse.json({ 
      audioUrl: null,
      audioSize: 0,
      message: '语音合成失败（本地开发模式）'
    });
  }
}
