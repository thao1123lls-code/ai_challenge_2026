import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

// IMPORTANT: Không import @xenova/transformers ở top-level để tránh webpack bundle native addon (.node)
// gây lỗi build production.
const prisma = new PrismaClient();

const toVectorString = (arr: number[]) => `[${arr.join(',')}]`;

type SearchRequestBody = {
  searchQuery?: string;
};

type SearchResultItem = {
  videoTitle: string;
  timestamp: number;
  similarity: number;
  videoId: string;
};

type SearchResponse =
  | { success: true; data: SearchResultItem[] }
  | { success: false; error: string };

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as SearchRequestBody;
    const { searchQuery } = body;

    if (!searchQuery) {
      const res: SearchResponse = { success: false, error: 'Vui lòng nhập từ khóa tìm kiếm' };
      return NextResponse.json(res, { status: 400 });
    }

    const { pipeline } = await import('@xenova/transformers');
    const extractor = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');

    // output.data thường là TypedArray/number[].
    const output = await extractor(searchQuery, { pooling: 'mean', normalize: true });
    const queryEmbedding = Array.from(output.data as unknown as number[]);
    const vectorString = toVectorString(queryEmbedding);

    const results = await prisma.$queryRaw<SearchResultItem[]>`
      SELECT 
        v.title AS "videoTitle",
        f.timestamp,
        f."videoId",
        1 - (f.embedding <=> ${vectorString}::vector) AS similarity
      FROM "VideoFrame" f
      JOIN "Video" v ON f."videoId" = v.id
      ORDER BY f.embedding <=> ${vectorString}::vector ASC
      LIMIT 20;
    `;

    const res: SearchResponse = { success: true, data: results };
    return NextResponse.json(res);
  } catch (error) {
    console.error('Lỗi khi tìm kiếm:', error);
    const res: SearchResponse = { success: false, error: 'Đã xảy ra lỗi hệ thống' };
    return NextResponse.json(res, { status: 500 });
  }
}

