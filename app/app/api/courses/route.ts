import { NextRequest, NextResponse } from 'next/server';
import { loadCourses } from '../../lib/scraper';

/**
 * GET /api/courses?city=&format=&tag=&page=1&limit=10
 * Returns filtered list of courses with pagination.
 */
export async function GET(req: NextRequest) {
  const courses = await loadCourses();
  const url = req.nextUrl;
  let results = courses;
  const city = url.searchParams.get('city');
  const format = url.searchParams.get('format');
  const tag = url.searchParams.get('tag');
  if (city && city !== 'any') {
    results = results.filter((c) => c.city && c.city.toLowerCase() === city.toLowerCase());
  }
  if (format && format !== 'both') {
    results = results.filter((c) => c.format && c.format === format);
  }
  if (tag) {
    results = results.filter((c) => c.tags && c.tags.some((t) => t.toLowerCase().includes(tag.toLowerCase())));
  }
  const page = parseInt(url.searchParams.get('page') || '1', 10);
  const limit = parseInt(url.searchParams.get('limit') || '20', 10);
  const start = (page - 1) * limit;
  const end = start + limit;
  const paginated = results.slice(start, end);
  return NextResponse.json({ results: paginated, total: results.length, page, limit });
}
