import { Course } from './store';

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .split(' ')
    .filter((t) => t.length > 2);
}

/**
 * A very simple TF-IDF based searcher. It is not a full BM25 implementation but
 * provides reasonable ranking for small corpora.
 */
export class SimpleSearchIndex {
  private docs: Course[] = [];
  private tfidf: Array<Map<string, number>> = [];
  private idf: Map<string, number> = new Map();
  private vocabulary: Set<string> = new Set();

  build(courses: Course[]) {
    this.docs = courses;
    this.vocabulary.clear();
    this.tfidf = [];
    const df: Map<string, number> = new Map();
    courses.forEach((course, idx) => {
      const tokens = tokenize(
        `${course.title || ''} ${course.description || ''} ${(course.tags || []).join(' ')}`,
      );
      const tf: Map<string, number> = new Map();
      tokens.forEach((t) => {
        tf.set(t, (tf.get(t) || 0) + 1);
      });
      this.tfidf[idx] = tf;
      tf.forEach((_, term) => {
        this.vocabulary.add(term);
        df.set(term, (df.get(term) || 0) + 1);
      });
    });
    // Compute idf
    this.idf = new Map();
    const N = courses.length;
    df.forEach((docCount, term) => {
      this.idf.set(term, Math.log((N + 1) / (docCount + 1)) + 1);
    });
    // Multiply tf with idf to precompute doc vectors
    this.tfidf = this.tfidf.map((tf) => {
      const tfidfVec = new Map<string, number>();
      tf.forEach((count, term) => {
        const idf = this.idf.get(term) || 0;
        tfidfVec.set(term, (count / tf.size) * idf);
      });
      return tfidfVec;
    });
  }

  search(query: string, k = 5): Array<{ course: Course; score: number }> {
    const qTokens = tokenize(query);
    const qTf: Map<string, number> = new Map();
    qTokens.forEach((t) => {
      qTf.set(t, (qTf.get(t) || 0) + 1);
    });
    // compute query vector
    const qVec: Map<string, number> = new Map();
    qTf.forEach((count, term) => {
      const idf = this.idf.get(term) || 0;
      qVec.set(term, (count / qTf.size) * idf);
    });
    // compute dot product with docs
    const scores: Array<{ idx: number; score: number }> = [];
    this.tfidf.forEach((docVec, idx) => {
      let score = 0;
      qVec.forEach((qweight, term) => {
        const dweight = docVec.get(term) || 0;
        score += qweight * dweight;
      });
      if (score > 0) scores.push({ idx, score });
    });
    scores.sort((a, b) => b.score - a.score);
    return scores.slice(0, k).map(({ idx, score }) => ({ course: this.docs[idx], score }));
  }
}
