import { NextRequest, NextResponse } from 'next/server';
import { sendLeadEmail } from '../../lib/mailer';

export async function POST(req: NextRequest) {
  try {
    const { contact, profile, recommended, chatHistory } = await req.json();
    if (!contact || !contact.name || !contact.email) {
      return NextResponse.json({ error: 'Contact name and email required' }, { status: 400 });
    }
    await sendLeadEmail(contact, profile, recommended, chatHistory);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to send lead' }, { status: 500 });
  }
}
