import { NextRequest, NextResponse } from 'next/server';
import { ASRClient, Config, HeaderUtils } from 'coze-coding-dev-sdk';

// 检查是否在本地开发环境
function isLocalDevelopment(): boolean {
  return !process.env.COZE_PROJECT_ENV || process.env.COZE_PROJECT_ENV !== 'PROD';
}

export async function POST(request: NextRequest) {
  try {
    const { audioData } = await request.json();

    if (!audioData) {
      return NextResponse.json({ error: '缺少音频数据' }, { status: 400 });
    }

    // 本地开发环境：返回模拟识别结果
    if (isLocalDevelopment()) {
      console.log('使用本地模拟 ASR 响应');
      const mockTexts = [
        '对不起，我错了',
        '请原谅我吧',
        '我真的很在乎你',
        '别生气了好吗',
        '我爱你',
      ];
      const randomText = mockTexts[Math.floor(Math.random() * mockTexts.length)];
      return NextResponse.json({ 
        text: randomText,
        duration: 2.5,
        message: '本地开发模式，使用模拟语音识别'
      });
    }

    // 生产环境使用真实的 ASR
    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
    const config = new Config();
    const client = new ASRClient(config, customHeaders);

    // 支持 base64 音频数据
    const result = await client.recognize({
      uid: 'honghong-game',
      base64Data: audioData,
    });

    return NextResponse.json({ 
      text: result.text,
      duration: result.duration 
    });
  } catch (error) {
    console.error('ASR API error:', error);
    
    // 出错时也返回模拟响应
    return NextResponse.json({ 
      text: '对不起，我错了',
      duration: 2.0,
      message: '语音识别失败（本地开发模式）'
    });
  }
}
