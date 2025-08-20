import { NextRequest, NextResponse } from 'next/server';
import { loadCourses } from '../../lib/scraper';
import { matchCourses } from '../../lib/match';

export async function POST(req: NextRequest) {
  try {
    const { answers } = await req.json();
    if (!answers || typeof answers !== 'object') {
      return NextResponse.json({ error: 'Answers required' }, { status: 400 });
    }
    // Compute profile heuristically same as in front-end
    const profile: any = {
      programming: 0,
      data: 0,
      devops: 0,
      design: 0,
      pm: 0,
      marketing: 0,
    };
    Object.keys(answers).forEach((key) => {
      const val = answers[key];
      const value = Array.isArray(val) ? val.length : parseInt(val) || (val === 'yes' ? 1 : 0);
      if (key.includes('programming')) profile.programming += value;
      if (key.includes('data')) profile.data += value;
      if (key.includes('devops')) profile.devops += value;
      if (key.includes('design')) profile.design += value;
      if (key.includes('pm')) profile.pm += value;
      if (key.includes('marketing')) profile.marketing += value;
    });
    // Normalise to 0-100
    ['programming','data','devops','design','pm','marketing'].forEach((cat) => {
      profile[cat] = Math.min(100, profile[cat] * 20);
    });
    profile.city = answers.city;
    profile.format = answers.preferred_format;
    profile.priceMax = answers.budget ? parseInt(answers.budget) : undefined;
    profile.language = answers.language;
    const courses = await loadCourses();
    const recommendations = matchCourses(profile, courses, 5);
    const recommended = recommendations.map((r) => ({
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
      confidence: parseFloat((r.score / 100).toFixed(3)),
      explanation: r.explanation,
    }));
    return NextResponse.json({ profile, recommended });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Test processing failed' }, { status: 500 });
  }
}
