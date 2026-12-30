import { createYearEndMeeting } from '@/lib/notion';
import { NextResponse } from 'next/server';

const CATEGORY_IDS = ['content', 'music', 'food', 'shopping'];

export async function POST(request) {
  try {
    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: 'リクエスト形式が正しくありません' }, { status: 400 });
    }
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return NextResponse.json({ error: 'リクエスト形式が正しくありません' }, { status: 400 });
    }

    const year = Number(body.year);
    const hasValidChoices = body.choices && CATEGORY_IDS.every((category) => (
      typeof body.choices[category]?.best === 'string'
      && body.choices[category].best.trim().length > 0
      && body.choices[category].best.length <= 2000
      && typeof body.choices[category]?.worst === 'string'
      && body.choices[category].worst.trim().length > 0
      && body.choices[category].worst.length <= 2000
    ));

    if (!Number.isInteger(year) || year < 1 || year > 9999 || !hasValidChoices) {
      return NextResponse.json({ error: '年と各カテゴリのベスト・ワーストを入力してください' }, { status: 400 });
    }

    await createYearEndMeeting({ year, choices: body.choices });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Notion API Error:', error);
    return NextResponse.json({ error: '年末会議記録の保存に失敗しました' }, { status: 500 });
  }
}
