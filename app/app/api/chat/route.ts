import { NextRequest, NextResponse } from 'next/server';
import { ragSearch } from '../../lib/rag';
import { chatWithLLM } from '../../lib/llm';

const SYSTEM_PROMPT = `Tu esi BIT kursų konsultantas. Gali atsakyti tik apie BIT (bit.lt) kursus: programas, trukmę, kainas, reikalavimus, registraciją, datas, formatus, miestus. Jei klausimas už ribų – mandagiai atsisakyk ir primink ribas. Visada remkis RAG paieškos rasta informacija ir cituok bit.lt nuorodas. Jei informacijos trūksta – pasakyk “Neturiu tikslių duomenų, štai artimiausia susijusi informacija…”. Gerbk vartotojo kalbą (LT/EN), būk aiškus, glaustas ir naudingas.`;

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json();
    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: 'Messages missing' }, { status: 400 });
    }
    // Extract last user question
    const last = messages[messages.length - 1];
    const query = last?.content || '';
    const searchResults = await ragSearch(query, 5);
    const answer = await chatWithLLM(messages, searchResults, SYSTEM_PROMPT);
    // derive recommended courses as top search results with their scores normalised
    const recommended = searchResults.map((r) => ({
      id: r.course.id,
      title: r.course.title,
      description: r.course.description,
      duration: r.course.duration,
      price: r.course.price,
      format: r.course.format,
      city: r.course.city,
      language: r.course.language,
      startDate: r.course.startDate,
      tags: r.course.tags,
      url: r.course.url,
      confidence: parseFloat(r.score.toFixed(3)),
    }));
    return NextResponse.json({ message: answer, recommended });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Chat failed' }, { status: 500 });
  }
}
