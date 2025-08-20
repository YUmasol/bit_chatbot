import { Course } from './store';
import { logger } from './logger';

interface Message {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

/**
 * Compose a chat response using either a remote model (OpenAI/Gemini) or a simple
 * local summariser based on search results. It respects the system prompt
 * restrictions to answer only about BIT courses.
 */
export async function chatWithLLM(
  messages: Message[],
  searchResults: { course: Course; score: number; snippet: string }[],
  systemPrompt: string,
): Promise<string> {
  const provider = process.env.MODEL_PROVIDER || 'local';
  // If provider is openai and key is available, call OpenAI
  if (provider === 'openai' && process.env.OPENAI_API_KEY) {
    try {
      const openaiMessages = [
        { role: 'system', content: systemPrompt },
        ...messages.map((m) => ({ role: m.role, content: m.content })),
        {
          role: 'user',
          content:
            'RAG paieškos rezultatai:\n' +
            searchResults
              .map((r, idx) => `${idx + 1}. ${r.snippet} (šaltinis: ${r.course.url})`)
              .join('\n'),
        },
      ];
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: openaiMessages,
          temperature: 0.2,
        }),
      });
      const data = await res.json();
      const answer = data.choices?.[0]?.message?.content;
      return answer || 'Atsiprašau, nepavyko gauti atsakymo.';
    } catch (err) {
      logger.error({ err }, 'OpenAI API call failed');
      // fallback to local summariser
    }
  }
  // If provider is gemini and key exists (not implemented), fallback to local summariser
  // Local summariser: simply return list of course titles and urls
  if (!searchResults || searchResults.length === 0) {
    return 'Neturiu tikslios informacijos. Pabandykite su kitomis užklausomis.';
  }
  const courses = searchResults.slice(0, 3);
  const bulletList = courses
    .map(
      (r, idx) =>
        `${idx + 1}. ${r.course.title} – ${r.course.description?.slice(0, 100)}… [šaltinis](${r.course.url})`,
    )
    .join('\n');
  return (
    'Radau šias programas BIT puslapyje pagal jūsų klausimą:\n' +
    bulletList +
    '\nJei klausimas yra ne apie BIT kursus, atsiprašau, galiu atsakyti tik apie bit.lt mokymus.'
  );
}
