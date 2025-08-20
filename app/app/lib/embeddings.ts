import { Course } from './store';
import { logger } from './logger';

let modelLoaded: any = null;

async function getLocalModel() {
  if (modelLoaded) return modelLoaded;
  const { pipeline } = await import('@xenova/transformers');
  modelLoaded = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
  return modelLoaded;
}

export async function embedText(text: string): Promise<number[]> {
  const provider = process.env.EMBEDDINGS || 'miniLM';
  if (provider === 'openai') {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) throw new Error('OPENAI_API_KEY missing');
    const res = await fetch('https://api.openai.com/v1/embeddings', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({ input: text, model: 'text-embedding-3-small' }),
    });
    const data = await res.json();
    return data.data[0].embedding;
  }
  // local provider
  const model = await getLocalModel();
  const output: any = await model(text, { pooling: 'mean', normalize: true });
  return Array.from(output.data);
}

function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  return dot / (Math.sqrt(normA) * Math.sqrt(normB) + 1e-8);
}

export class VectorIndex {
  private docs: Course[] = [];
  private embeddings: number[][] = [];

  async build(courses: Course[]) {
    this.docs = courses;
    this.embeddings = [];
    for (const course of courses) {
      const text = `${course.title || ''}. ${course.description || ''}. ${(course.tags || []).join(' ')}`;
      try {
        const emb = await embedText(text);
        this.embeddings.push(emb);
      } catch (err) {
        logger.error({ err }, 'Failed to embed text');
        this.embeddings.push([]);
      }
    }
  }

  async search(query: string, k = 5): Promise<Array<{ course: Course; score: number }>> {
    let qEmbed: number[];
    try {
      qEmbed = await embedText(query);
    } catch (err) {
      logger.error({ err }, 'Failed to embed query');
      return [];
    }
    const scores: Array<{ idx: number; score: number }> = [];
    this.embeddings.forEach((emb, idx) => {
      if (!emb || emb.length === 0) return;
      const score = cosineSimilarity(qEmbed, emb);
      scores.push({ idx, score });
    });
    scores.sort((a, b) => b.score - a.score);
    return scores.slice(0, k).map(({ idx, score }) => ({ course: this.docs[idx], score }));
  }
}
