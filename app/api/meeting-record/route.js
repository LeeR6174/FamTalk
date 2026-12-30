import { createMeetingRecord } from '@/lib/notion';
import { NextResponse } from 'next/server';

const MAX_FIELD_LENGTH = 2000;
const MAX_ENTRIES = 100;
const ITEM_TYPES = ['改善', 'ホメ'];

const isText = (value, { required = false, maxLength = MAX_FIELD_LENGTH } = {}) => (
  typeof value === 'string'
  && value.length <= maxLength
  && (!required || value.trim().length > 0)
);

const isEntryList = (value, validateEntry) => (
  Array.isArray(value)
  && value.length <= MAX_ENTRIES
  && value.every(validateEntry)
);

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

    const isDate = (value) => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
    const validGoals = isEntryList(body.reviewedGoals, (goal) => (
      goal && typeof goal === 'object'
      && isText(goal.content, { required: true })
      && isText(goal.from, { maxLength: 100 })
      && isText(goal.answer)
    ));
    const validItems = isEntryList(body.items, (item) => (
      item && typeof item === 'object'
      && ITEM_TYPES.includes(item.type)
      && isText(item.content, { required: true })
      && isText(item.from, { maxLength: 100 })
      && isText(item.to, { maxLength: 100 })
      && isText(item.answer)
    ));
    const validNextGoals = isEntryList(body.nextGoals, (goal) => isText(goal, { required: true }));

    if (
      !Number.isInteger(body.meetingNumber)
      || body.meetingNumber < 1
      || typeof body.recordedAt !== 'string'
      || !/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}\.\d{3}$/.test(body.recordedAt)
      || !isDate(body.startDate)
      || !isDate(body.endDate)
      || body.startDate > body.endDate
      || !validGoals
      || !validItems
      || !validNextGoals
    ) {
      return NextResponse.json({ error: '家族会議記録の内容が正しくありません' }, { status: 400 });
    }

    await createMeetingRecord(body);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Notion API Error:', error);
    return NextResponse.json({ error: '家族会議記録の保存に失敗しました' }, { status: 500 });
  }
}
