import { SimpleSearchIndex } from './bm25';
import { VectorIndex } from './embeddings';
import { loadCourses } from './scraper';
import { Course } from './store';

// Instances of indexes
let bm25Index: SimpleSearchIndex | null = null;
let vectorIndex: VectorIndex | null = null;
let coursesCache: Course[] | null = null;

async function ensureIndexes() {
  if (!coursesCache) {
    coursesCache = await loadCourses();
  }
  if (!bm25Index) {
    bm25Index = new SimpleSearchIndex();
    bm25Index.build(coursesCache);
  }
  if (!vectorIndex) {
    vectorIndex = new VectorIndex();
    await vectorIndex.build(coursesCache);
  }
}

/**
 * Perform a hybrid RAG search using both term-based and vector-based retrieval. Returns top k results.
 */
export async function ragSearch(query: string, k = 5): Promise<Array<{ course: Course; score: number; snippet: string }>> {
  if (!query) return [];
  await ensureIndexes();
  const bmResults = bm25Index ? bm25Index.search(query, k * 3) : [];
  const vecResults = vectorIndex ? await vectorIndex.search(query, k * 3) : [];
  // Build rank maps
  const rankMap: Map<string, { bmRank?: number; vecRank?: number }> = new Map();
  bmResults.forEach((res, idx) => {
    rankMap.set(res.course.id, { ...rankMap.get(res.course.id), bmRank: idx + 1 });
  });
  vecResults.forEach((res, idx) => {
    rankMap.set(res.course.id, { ...rankMap.get(res.course.id), vecRank: idx + 1 });
  });
  // Compute RRF score
  const results: Array<{ course: Course; score: number; snippet: string }> = [];
  rankMap.forEach((ranks, id) => {
    const course = coursesCache?.find((c) => c.id === id);
    if (!course) return;
    const bmRank = ranks.bmRank ?? 1000;
    const vecRank = ranks.vecRank ?? 1000;
    const rrfScore = 1 / (bmRank + 1) + 1 / (vecRank + 1);
    const snippet = (course.description || '').slice(0, 160) + '…';
    results.push({ course, score: rrfScore, snippet });
  });
  results.sort((a, b) => b.score - a.score);
  return results.slice(0, k);
}
