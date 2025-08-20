import { Course } from './store';

export interface Profile {
  programming: number;
  data: number;
  devops: number;
  design: number;
  pm: number;
  marketing: number;
  city?: string;
  format?: string;
  priceMax?: number;
  language?: string;
}

const CATEGORY_KEYWORDS: Record<string, string[]> = {
  programming: ['javascript', 'python', 'java', 'c#', 'csharp', 'frontend', 'backend', 'fullstack'],
  data: ['sql', 'analitika', 'data', 'excel', 'python'],
  devops: ['aws', 'azure', 'devops', 'cloud'],
  design: ['ux', 'ui', 'design', 'figma'],
  pm: ['projekt', 'project', 'product', 'pm', 'agile'],
  marketing: ['marketing', 'seo', 'ads', 'google', 'facebook'],
};

function computeCourseCategoryScores(course: Course): Record<string, number> {
  const scores: Record<string, number> = {
    programming: 0,
    data: 0,
    devops: 0,
    design: 0,
    pm: 0,
    marketing: 0,
  };
  const text = `${course.title || ''} ${(course.tags || []).join(' ')} ${(course.description || '')}`.toLowerCase();
  Object.entries(CATEGORY_KEYWORDS).forEach(([cat, keywords]) => {
    keywords.forEach((kw) => {
      if (text.includes(kw)) {
        scores[cat] += 1;
      }
    });
  });
  return scores;
}

export function matchCourses(profile: Profile, courses: Course[], k = 5): Array<{ course: Course; score: number; explanation: string }> {
  const results: Array<{ course: Course; score: number; explanation: string }> = [];
  courses.forEach((course) => {
    let score = 0;
    const catScores = computeCourseCategoryScores(course);
    Object.keys(catScores).forEach((cat) => {
      // @ts-ignore
      score += (profile[cat] || 0) * (catScores[cat] || 0);
    });
    // Normalize by number of categories hit
    // Apply filters
    if (profile.city && profile.city !== 'any' && course.city && profile.city.toLowerCase() !== course.city.toLowerCase()) {
      score *= 0.5;
    }
    if (profile.format && profile.format !== 'both' && course.format && profile.format !== course.format) {
      score *= 0.5;
    }
    if (profile.language && profile.language !== 'any' && course.language && profile.language.toLowerCase() !== course.language.toLowerCase()) {
      score *= 0.5;
    }
    if (profile.priceMax && course.price) {
      const priceMatch = course.price.match(/\d+/);
      const numericPrice = priceMatch ? parseInt(priceMatch[0]) : undefined;
      if (numericPrice && numericPrice > profile.priceMax) {
        score *= 0.5;
      }
    }
    const explanationParts: string[] = [];
    if (catScores.programming && profile.programming > 0) explanationParts.push('atitinka programavimo profilį');
    if (catScores.data && profile.data > 0) explanationParts.push('atitinka analitikos profilį');
    if (catScores.devops && profile.devops > 0) explanationParts.push('atitinka DevOps profilį');
    if (catScores.design && profile.design > 0) explanationParts.push('atitinka dizaino profilį');
    if (catScores.pm && profile.pm > 0) explanationParts.push('atitinka projektų valdymo profilį');
    if (catScores.marketing && profile.marketing > 0) explanationParts.push('atitinka marketingo profilį');
    if (profile.city && course.city && profile.city.toLowerCase() === course.city.toLowerCase()) explanationParts.push(`miestas: ${course.city}`);
    if (profile.format && course.format && profile.format === course.format) explanationParts.push(`formatas: ${course.format}`);
    results.push({ course, score, explanation: explanationParts.join(', ') });
  });
  results.sort((a, b) => b.score - a.score);
  return results.slice(0, k);
}
