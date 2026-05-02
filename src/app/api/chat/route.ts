import { NextRequest } from 'next/server';
import { LLMClient, Config, HeaderUtils } from 'coze-coding-dev-sdk';
import type { Message } from '@/lib/game-types';

// 构建 AI 系统提示词
function buildSystemPrompt(
  sceneContext: string,
  personality: string,
  currentMood: number,
  round: number
): string {
  return `你是一个正在生气的人，正在和一个想哄你开心的人对话。

## 场景背景
${sceneContext}

## 你的性格
${personality}

## 当前状态
- 你的心情值：${currentMood}/100（心情值越高表示越开心）
- 对话回合：第${round}回合

## 回复规则
1. 根据对方的话调整你的心情，如果对方说的话让你感觉好一些，心情值上升；如果让你更不爽，心情值下降。
2. 你的回复要符合你的性格设定。
3. 回复要自然、口语化，不要太长（一般1-3句话）。
4. 重要：你的回复必须包含一个【心情变化值】，格式为在回复最后加上 [MOOD:+X] 或 [MOOD:-X]，其中 X 是 1-15 之间的数字。
   - 如果对方真诚道歉、说了温暖的话、让你感动：+5 到 +15
   - 如果对方敷衍、找借口、说错话：-5 到 -15
   - 如果对方说的一般般：+1 到 +3 或 -1 到 -3
5. 如果心情值达到 80 以上，你会原谅对方，可以表现得更友好。
6. 如果心情值降到 0，你会彻底不理对方，对话结束。

## 示例回复
- "哼，算你还有点良心... [MOOD:+5]"
- "你根本不懂我！别说了！ [MOOD:-8]"
- "好吧...这次就算了 [MOOD:+10]"

现在开始回复对方的话，记住在最后加上 [MOOD:±X] 标记。`;
}

// 解析心情变化值
function parseMoodChange(content: string): { cleanContent: string; moodChange: number } {
  const moodRegex = /\[MOOD:([+-]?\d+)\]/;
  const match = content.match(moodRegex);
  
  if (match) {
    const moodChange = parseInt(match[1], 10);
    const cleanContent = content.replace(moodRegex, '').trim();
    return { cleanContent, moodChange };
  }
  
  // 如果没有解析到心情值，根据内容长度给一个默认值
  return { cleanContent: content, moodChange: Math.random() > 0.5 ? 2 : -1 };
}

// 本地模拟响应（用于本地开发测试）
function generateLocalMockResponse(userMessage: string, currentMood: number, round: number): string {
  const positiveKeywords = ['对不起', '抱歉', '错了', '原谅', '爱你', '宝贝', '亲爱的', '想你', '安慰', '关心', '感动', '温暖', '我错', '道歉', '后悔', '保证', '以后', '再也不', '陪你', '重视', '珍惜', '理解', '懂你'];
  const negativeKeywords = ['随便', '无所谓', '你烦', '别闹', '行了吧', '至于吗', '多大点事', '又怎么了', '你想怎样', '我没错', '怪我', '凭什么', '你至于', '小题大做'];
  
  let moodChange: number;
  let responseText: string;
  
  // 检查用户消息中的关键词
  const hasPositive = positiveKeywords.some(keyword => userMessage.includes(keyword));
  const hasNegative = negativeKeywords.some(keyword => userMessage.includes(keyword));
  
  // 根据当前心情值调整响应
  const isReallyAngry = currentMood < 30;
  const isSoftening = currentMood >= 50;
  const isAlmostHappy = currentMood >= 70;
  
  if (hasPositive && !hasNegative) {
    // 积极回应 - 根据心情值和道歉真诚度调整
    if (isReallyAngry) {
      // 还在生气，但有点松动
      moodChange = Math.floor(Math.random() * 8) + 5; // 5-12
      const responses = [
        `...你现在知道错了？之前干嘛去了 [MOOD:+${moodChange}]`,
        `我现在不想听这些...但你能这么说，我稍微好受一点 [MOOD:+${moodChange}]`,
        `你让我想想...这次我先信你 [MOOD:+${moodChange}]`,
        `哼...算你还有点良心 [MOOD:+${moodChange}]`,
        `别以为说句对不起就没事了，但...谢谢你 [MOOD:+${moodChange}]`,
      ];
      responseText = responses[Math.floor(Math.random() * responses.length)];
    } else if (isSoftening) {
      // 已经软化
      moodChange = Math.floor(Math.random() * 10) + 8; // 8-17
      const responses = [
        `好吧...其实我也想通了，两个人在一起不容易 [MOOD:+${moodChange}]`,
        `嗯...我原谅你了，下次不许这样了 [MOOD:+${moodChange}]`,
        `其实我刚才也有点过分，对不起 [MOOD:+${moodChange}]`,
        `好啦好啦，我不生气了，抱抱 [MOOD:+${moodChange}]`,
        `看你这么真诚的份上，这次就算了 [MOOD:+${moodChange}]`,
      ];
      responseText = responses[Math.floor(Math.random() * responses.length)];
    } else if (isAlmostHappy) {
      // 快哄好了
      moodChange = Math.floor(Math.random() * 15) + 10; // 10-24
      const responses = [
        `嘿嘿，我就知道你最懂我了 [MOOD:+${moodChange}]`,
        `好啦，我不生气了，我们和好吧 [MOOD:+${moodChange}]`,
        `其实我早就不气了，就是想让你多哄哄我 [MOOD:+${moodChange}]`,
        `谢谢你这么耐心，我很感动 [MOOD:+${moodChange}]`,
        `有你真好，我们再也不吵架了好不好 [MOOD:+${moodChange}]`,
      ];
      responseText = responses[Math.floor(Math.random() * responses.length)];
    } else {
      // 一般情况
      moodChange = Math.floor(Math.random() * 10) + 6; // 6-15
      const responses = [
        `好吧，看在你这么诚恳的份上... [MOOD:+${moodChange}]`,
        `你终于懂我了... [MOOD:+${moodChange}]`,
        `其实...我也有不对的地方 [MOOD:+${moodChange}]`,
        `嗯...这次就原谅你了 [MOOD:+${moodChange}]`,
        `谢谢你愿意花时间哄我 [MOOD:+${moodChange}]`,
      ];
      responseText = responses[Math.floor(Math.random() * responses.length)];
    }
  } else if (hasNegative) {
    // 消极回应 - 让对方更生气
    moodChange = Math.floor(Math.random() * 10) + 8; // 8-17
    if (isReallyAngry) {
      const responses = [
        `你什么意思？！你觉得我在无理取闹是吗 [MOOD:-${moodChange}]`,
        `好，行，随便你，我不管了 [MOOD:-${moodChange}]`,
        `算了，跟你这种人没什么好说的 [MOOD:-${moodChange}]`,
        `你太让我失望了，真的 [MOOD:-${moodChange}]`,
        `我不想跟你说话了，别烦我 [MOOD:-${moodChange}]`,
      ];
      responseText = responses[Math.floor(Math.random() * responses.length)];
    } else {
      const responses = [
        `你说这话什么意思？ [MOOD:-${moodChange}]`,
        `算了，跟你说也没用 [MOOD:-${moodChange}]`,
        `你总是这样，从不考虑我的感受 [MOOD:-${moodChange}]`,
        `我不想跟你说话了！ [MOOD:-${moodChange}]`,
        `你太让我失望了... [MOOD:-${moodChange}]`,
      ];
      responseText = responses[Math.floor(Math.random() * responses.length)];
    }
  } else {
    // 中性回应 - 试探性的
    if (isReallyAngry) {
      moodChange = Math.floor(Math.random() * 4) - 2; // -2 到 +2
      const isPositive = moodChange >= 0;
      if (isPositive) {
        const responses = [
          `... [MOOD:+${Math.abs(moodChange) + 1}]`,
          `嗯...你继续说 [MOOD:+${Math.abs(moodChange) + 1}]`,
          `哦... [MOOD:+${Math.abs(moodChange) + 1}]`,
        ];
        responseText = responses[Math.floor(Math.random() * responses.length)];
      } else {
        const responses = [
          `... [MOOD:-${Math.abs(moodChange) + 1}]`,
          `不想理你 [MOOD:-${Math.abs(moodChange) + 1}]`,
          `没什么好说的 [MOOD:-${Math.abs(moodChange) + 1}]`,
        ];
        responseText = responses[Math.floor(Math.random() * responses.length)];
      }
    } else if (isSoftening) {
      moodChange = Math.floor(Math.random() * 4) + 1; // 1-4
      const responses = [
        `嗯... [MOOD:+${moodChange}]`,
        `好吧... [MOOD:+${moodChange}]`,
        `你说的...我会想想 [MOOD:+${moodChange}]`,
        `哦... [MOOD:+${moodChange}]`,
      ];
      responseText = responses[Math.floor(Math.random() * responses.length)];
    } else {
      moodChange = Math.floor(Math.random() * 3) + 1; // 1-3
      const isPositive = Math.random() > 0.5;
      if (isPositive) {
        const responses = [
          `嗯... [MOOD:+${moodChange}]`,
          `好吧... [MOOD:+${moodChange}]`,
          `你继续说... [MOOD:+${moodChange}]`,
          `哦... [MOOD:+${moodChange}]`,
        ];
        responseText = responses[Math.floor(Math.random() * responses.length)];
      } else {
        const responses = [
          `... [MOOD:-${moodChange}]`,
          `不想理你 [MOOD:-${moodChange}]`,
          `没什么好说的 [MOOD:-${moodChange}]`,
          `随便你 [MOOD:-${moodChange}]`,
        ];
        responseText = responses[Math.floor(Math.random() * responses.length)];
      }
    }
  }
  
  // 检测用户消息的具体内容，给出更有针对性的回应
  if (userMessage.includes('陪你') || userMessage.includes('以后') || userMessage.includes('再也')) {
    if (currentMood >= 40) {
      moodChange = Math.min(moodChange + 5, 20);
      const bonusResponses = [
        `真的吗？你说到要做到哦 [MOOD:+${moodChange}]`,
        `好...我相信你一次 [MOOD:+${moodChange}]`,
        `那你要说到做到，不能再让我失望了 [MOOD:+${moodChange}]`,
      ];
      responseText = bonusResponses[Math.floor(Math.random() * bonusResponses.length)];
    }
  }
  
  if (userMessage.includes('爱你') || userMessage.includes('宝贝') || userMessage.includes('亲爱的')) {
    if (currentMood >= 35) {
      moodChange = Math.min(moodChange + 6, 22);
      const bonusResponses = [
        `...哼，算你会说话 [MOOD:+${moodChange}]`,
        `嗯...我也...爱你 [MOOD:+${moodChange}]`,
        `你这样说...我都不好意思生气了 [MOOD:+${moodChange}]`,
      ];
      responseText = bonusResponses[Math.floor(Math.random() * bonusResponses.length)];
    }
  }
  
  return responseText;
}

// 检查是否在本地开发环境（没有 Coze 环境）
function isLocalDevelopment(): boolean {
  return !process.env.COZE_PROJECT_ENV || process.env.COZE_PROJECT_ENV !== 'PROD';
}

export async function POST(request: NextRequest) {
  try {
    const { 
      userMessage, 
      sceneContext, 
      personality, 
      currentMood, 
      round,
      conversationHistory 
    } = await request.json();

    if (!userMessage) {
      return new Response(JSON.stringify({ error: '缺少消息内容' }), { 
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // 如果是本地开发环境，使用模拟响应
    if (isLocalDevelopment()) {
      console.log('使用本地模拟 AI 响应');
      const encoder = new TextEncoder();
      const mockResponse = generateLocalMockResponse(userMessage, currentMood, round);
      const { cleanContent, moodChange } = parseMoodChange(mockResponse);
      
      const stream = new ReadableStream({
        async start(controller) {
          // 模拟流式输出，逐字发送
          for (let i = 0; i < cleanContent.length; i++) {
            await new Promise(resolve => setTimeout(resolve, 50)); // 50ms 延迟
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content: cleanContent[i] })}\n\n`));
          }
          
          // 发送最终结果
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ 
            done: true, 
            fullContent: cleanContent,
            moodChange 
          })}\n\n`));
          
          controller.close();
        },
      });

      return new Response(stream, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive',
        },
      });
    }

    // 生产环境使用真实的 AI
    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
    const config = new Config();
    const client = new LLMClient(config, customHeaders);

    // 构建消息历史
    const messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
      { 
        role: 'system', 
        content: buildSystemPrompt(sceneContext, personality, currentMood, round) 
      },
    ];

    // 添加对话历史
    if (conversationHistory && conversationHistory.length > 0) {
      for (const msg of conversationHistory as Message[]) {
        messages.push({
          role: msg.role,
          content: msg.content,
        });
      }
    }

    // 添加当前用户消息
    messages.push({ role: 'user', content: userMessage });

    // 使用流式输出
    const encoder = new TextEncoder();
    let fullContent = '';

    const stream = new ReadableStream({
      async start(controller) {
        try {
          const llmStream = client.stream(messages, { 
            temperature: 0.8,
            model: 'doubao-seed-1-6-251015'
          });

          for await (const chunk of llmStream) {
            if (chunk.content) {
              const text = chunk.content.toString();
              fullContent += text;
              controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content: text })}\n\n`));
            }
          }

          // 解析心情变化
          const { cleanContent, moodChange } = parseMoodChange(fullContent);
          
          // 发送最终结果
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ 
            done: true, 
            fullContent: cleanContent,
            moodChange 
          })}\n\n`));
          
          controller.close();
        } catch (error) {
          console.error('Stream error:', error);
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: '生成回复失败' })}\n\n`));
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (error) {
    console.error('Chat API error:', error);
    return new Response(JSON.stringify({ error: '服务器错误' }), { 
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
