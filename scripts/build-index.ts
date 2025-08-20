#!/usr/bin/env ts-node
import { scrapeCourses, saveCourses } from '../app/lib/scraper';
import { SimpleSearchIndex } from '../app/lib/bm25';
import { VectorIndex } from '../app/lib/embeddings';

async function main() {
  console.log('Scraping courses...');
  const courses = await scrapeCourses();
  await saveCourses(courses);
  console.log('Building BM25 index...');
  const bm = new SimpleSearchIndex();
  bm.build(courses);
  console.log('Building vector index...');
  const vec = new VectorIndex();
  await vec.build(courses);
  console.log('Done.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
