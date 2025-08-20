import { NextRequest, NextResponse } from 'next/server';
import { scrapeCourses, saveCourses } from '../../lib/scraper';

/**
 * POST /api/scrape
 * Initiates scraping of course pages. Requires ADMIN_API_KEY header or query parameter for security.
 */
export async function POST(req: NextRequest) {
  const key = req.headers.get('x-api-key') || req.nextUrl.searchParams.get('key');
  const adminKey = process.env.ADMIN_API_KEY;
  if (!adminKey || key !== adminKey) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const body = await req.json().catch(() => ({}));
    const seedUrls: string[] | undefined = body?.seedUrls;
    const courses = await scrapeCourses(seedUrls);
    await saveCourses(courses);
    return NextResponse.json({ success: true, count: courses.length });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Scraping failed' }, { status: 500 });
  }
}
