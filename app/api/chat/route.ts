import { NextResponse } from 'next/server';

type ChatRequestBody = {
  message?: string;
  context?: string;
};

function buildOfflineReply(message: string, context?: string) {
  const normalized = message.trim().toLowerCase();
  const contextSnippet = context ? ` Context noted: ${context.trim().slice(0, 140)}.` : '';

  if (normalized.includes('complaint')) {
    return `I can help you file or track a complaint.${contextSnippet} Start by selecting the road, adding a description, and reviewing the auto-routing summary.`;
  }

  if (normalized.includes('emergency') || normalized.includes('sos') || normalized.includes('help')) {
    return `If this is an emergency, call 108, 100, or 1033 immediately.${contextSnippet} Then tap SOS to share your location and see nearby services.`;
  }

  if (normalized.includes('budget') || normalized.includes('spend')) {
    return `I can summarize budgets, sanctioned amounts, and utilization.${contextSnippet} Use the dashboard and budget pages to compare spending by road, state, and district.`;
  }

  return `RoadWatch is ready to help.${contextSnippet} You can ask me about road condition, complaints, emergency contacts, or budget transparency.`;
}

export async function POST(request: Request) {
  let body: ChatRequestBody = {};

  try {
    body = (await request.json()) as ChatRequestBody;
  } catch {
    return NextResponse.json({ reply: 'Invalid request body.' }, { status: 400 });
  }

  const message = String(body.message ?? '').trim();
  const context = String(body.context ?? '').trim();

  if (!message) {
    return NextResponse.json({ reply: 'Please send a message so I can help.' }, { status: 400 });
  }

  const apiKey = process.env.CLAUDE_API_KEY;

  if (!apiKey) {
    return NextResponse.json({ reply: buildOfflineReply(message, context) });
  }

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 300,
        temperature: 0.2,
        system: 'You are RoadWatch Assistant, a concise and helpful guide for road transparency, complaints, emergency response, and budget monitoring in India.',
        messages: [
          {
            role: 'user',
            content: `User message: ${message}${context ? `\n\nContext: ${context}` : ''}`,
          },
        ],
      }),
    });

    if (!response.ok) {
      throw new Error(`Claude request failed with status ${response.status}`);
    }

    const data = (await response.json()) as {
      content?: Array<{ type?: string; text?: string }>;
    };

    const reply = data.content?.find((item) => item.type === 'text')?.text?.trim();

    return NextResponse.json({
      reply: reply || buildOfflineReply(message, context),
    });
  } catch {
    return NextResponse.json({
      reply: buildOfflineReply(message, context),
    });
  }
}