import { NextRequest, NextResponse } from 'next/server';
import { ragSearch } from '../../lib/rag';

export async function POST(req: NextRequest) {
  try {
    const { query, topK } = await req.json();
    if (!query || typeof query !== 'string') {
      return NextResponse.json({ error: 'Query required' }, { status: 400 });
    }
    const k = typeof topK === 'number' ? topK : 5;
    const results = await ragSearch(query, k);
    // Convert to minimal response
    const hits = results.map((r) => ({
      id: r.course.id,
      title: r.course.title,
      snippet: r.snippet,
      url: r.course.url,
      score: r.score,
    }));
    return NextResponse.json({ hits });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Search failed' }, { status: 500 });
  }
}
