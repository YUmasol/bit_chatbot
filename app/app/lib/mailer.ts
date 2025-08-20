import nodemailer from 'nodemailer';
import { logger } from './logger';
import { Course } from './store';

interface Contact {
  name: string;
  email: string;
  phone?: string;
  city?: string;
}

export async function sendLeadEmail(
  contact: Contact,
  profile: any,
  recommended: Course[],
  chatHistory: any[],
): Promise<void> {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SALES_EMAIL } = process.env;
  if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS || !SALES_EMAIL) {
    throw new Error('SMTP configuration missing');
  }
  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: parseInt(SMTP_PORT, 10),
    secure: false,
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
  });
  const courseList = recommended
    .map((c) => `${c.title} (${c.url})`)
    .join('\n');
  const profileSummary = Object.entries(profile || {})
    .map(([k, v]) => `${k}: ${v}`)
    .join('\n');
  const chatExcerpt = chatHistory
    .map((msg) => `${msg.role}: ${msg.content}`)
    .join('\n')
    .slice(-2000);
  const text = `Naujas BIT kursų lead\n\nVardas: ${contact.name}\nEl. paštas: ${contact.email}\nTelefonas: ${contact.phone || ''}\nMiestas: ${contact.city || ''}\n\nProfilis:\n${profileSummary}\n\nRekomenduoti kursai:\n${courseList}\n\nPokalbio ištrauka:\n${chatExcerpt}`;
  const html = text.replace(/\n/g, '<br/>');
  await transporter.sendMail({
    from: SMTP_USER,
    to: SALES_EMAIL,
    subject: 'Naujas BIT kursų lead',
    text,
    html,
  });
  logger.info('Lead email sent');
}
