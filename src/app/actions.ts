'use server';

import { buildSummary, extractSlides } from '@/lib/pptSummary';

export type AnalysisState =
  | { status: 'idle' }
  | { status: 'processing' }
  | {
      status: 'success';
      summaryLines: string[];
      topics: string[];
      keyInsights: string[];
      slides: { index: number; title: string; bullets: string[] }[];
      deckName: string;
    }
  | { status: 'error'; message: string };

export const initialState: AnalysisState = { status: 'idle' };

const MAX_FILE_SIZE = 20 * 1024 * 1024;

export async function analyzePpt(_: AnalysisState, formData: FormData): Promise<AnalysisState> {
  try {
    const file = formData.get('deck');
    if (!file || !(file instanceof File)) {
      return { status: 'error', message: 'Attach a .pptx file to analyse.' };
    }

    if (!file.name.toLowerCase().endsWith('.pptx')) {
      return { status: 'error', message: 'Only PowerPoint .pptx files are supported right now.' };
    }

    if (file.size > MAX_FILE_SIZE) {
      return { status: 'error', message: 'File exceeds the 20MB limit.' };
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const slides = await extractSlides(buffer);

    if (!slides.some((slide) => slide.rawText.length)) {
      return { status: 'error', message: 'No readable text blocks found in the presentation.' };
    }

    const summary = buildSummary(slides);

    return {
      status: 'success',
      summaryLines: summary.summaryLines,
      topics: summary.topics,
      keyInsights: summary.keyInsights,
      slides: summary.slides.map(({ index, title, bullets }) => ({ index, title, bullets })),
      deckName: file.name
    };
  } catch (error) {
    console.error('Failed to analyse PPTX', error);
    return { status: 'error', message: 'Unable to parse this deck. Make sure it is a standard .pptx file.' };
  }
}
