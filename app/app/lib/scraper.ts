import { promises as fs } from 'fs';
import path from 'path';
import cheerio from 'cheerio';
import got from 'got';
import { Course } from './store';
import { logger } from './logger';

const DATA_DIR = path.join(process.cwd(), 'data');
const COURSES_JSON = path.join(DATA_DIR, 'courses.json');
const URL_LIST = path.join(DATA_DIR, 'bit_urls.txt');

/**
 * Load list of course URLs from data/bit_urls.txt.
 */
async function loadUrlList(): Promise<string[]> {
  try {
    const content = await fs.readFile(URL_LIST, 'utf-8');
    return content
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
  } catch {
    return [];
  }
}

/**
 * Scrape course details from BIT website. It fetches each course URL and extracts fields.
 * This is a naive scraper and may need to be customised depending on the HTML structure.
 */
export async function scrapeCourses(seedUrls?: string[]): Promise<Course[]> {
  const urls = seedUrls && seedUrls.length > 0 ? seedUrls : await loadUrlList();
  const courses: Course[] = [];
  for (const url of urls) {
    try {
      const response = await got(url, { timeout: 15000 });
      const html = response.body;
      const $ = cheerio.load(html);
      const title = $('h1').first().text().trim() || $('title').text().trim();
      // Try to find a description in meta or first paragraph
      let description = $('meta[name="description"]').attr('content') || '';
      if (!description) {
        description = $('p').first().text().trim();
      }
      // Price: look for euro sign or numeric values
      let price: string | undefined;
      const priceElement = $("*:contains('€')").first();
      if (priceElement && priceElement.text()) {
        const match = priceElement.text().match(/\d+[\.,]?\d*/);
        if (match) price = match[0] + '€';
      }
      // Duration: look for hours/days/weeks in text
      let duration: string | undefined;
      const durMatch = html.match(/(\d+\s*(val|dien|sav|h))/i);
      if (durMatch) duration = durMatch[0];
      // Format and city
      let format: string | undefined;
      if (/online/i.test(html)) format = 'online';
      else if (/vietoje|klasėje|auditorijoje/i.test(html)) format = 'onsite';
      // city and language heuristics
      let city: string | undefined;
      if (/Vilni/gi.test(html)) city = 'Vilnius';
      else if (/Kaun/gi.test(html)) city = 'Kaunas';
      else if (/Klaip/gi.test(html)) city = 'Klaipėda';
      let language: string | undefined;
      if (/English|anglų/i.test(html)) language = 'EN';
      else language = 'LT';
      // Requirements and topics – naive: select lists in page
      const requirements: string[] = [];
      $('ul li').each((_, li) => {
        const text = $(li).text().trim();
        if (/reikalav|prereq/i.test(text)) requirements.push(text);
      });
      const topics: string[] = [];
      $('h2').each((_, h) => {
        const text = $(h).text().trim();
        if (/tema|modul/i.test(text)) {
          const next = $(h).next();
          if (next.is('ul')) {
            next.find('li').each((__, li) => topics.push($(li).text().trim()));
          }
        }
      });
      // Categories/tags: derive from URL segments or page keywords
      const tags: string[] = [];
      const urlParts = url.split('/');
      const slug = urlParts[urlParts.length - 1];
      if (slug) tags.push(slug);
      const keywords = $('meta[name="keywords"]').attr('content');
      if (keywords) {
        keywords.split(',').forEach((k) => tags.push(k.trim()));
      }
      courses.push({
        id: url,
        title,
        description,
        duration,
        price,
        format,
        city,
        language,
        startDate: undefined,
        tags,
        url,
      });
      logger.debug({ url, title }, 'Scraped course');
      // Respect politeness by delaying
      await new Promise((resolve) => setTimeout(resolve, 600));
    } catch (err) {
      logger.warn({ err, url }, 'Failed to scrape');
    }
  }
  return courses;
}

/** Save courses into local JSON file. */
export async function saveCourses(courses: Course[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(COURSES_JSON, JSON.stringify(courses, null, 2), 'utf-8');
  logger.info({ count: courses.length }, 'Courses saved');
}

/** Load courses from local JSON file. */
export async function loadCourses(): Promise<Course[]> {
  try {
    const data = await fs.readFile(COURSES_JSON, 'utf-8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}
