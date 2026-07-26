import { NextResponse } from 'next/server';
import { PrismaClient, Video, VideoFrame, ObjectInFrame } from '@prisma/client';

// IMPORTANT: Không import @xenova/transformers ở top-level để tránh webpack bundle native addon (.node)
// gây lỗi build production.
const prisma = new PrismaClient();

const toVectorString = (arr: number[]) => `[${arr.join(',')}]`;

type SearchRequestBody = {
  searchQuery?: string;
};

// The data structure for each item returned in the search results.
// It includes the full frame, its parent video, and detected objects, plus the similarity score.
export type SearchResultItem = {
  frame: VideoFrame & { video: Video; objects: ObjectInFrame[] };
  similarity: number;
};

type SearchResponse =
  | { success: true; data: SearchResultItem[] }
  | { success: false; error: string };

type RawQueryResult = {
  id: number;
  similarity: number;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as SearchRequestBody;
    const { searchQuery } = body;

    if (!searchQuery) {
      const res: SearchResponse = { success: false, error: 'Vui lòng nhập từ khóa tìm kiếm' };
      return NextResponse.json(res, { status: 400 });
    }

    // Dynamically import transformers to avoid bundling issues
    const { pipeline } = await import('@xenova/transformers');
    const extractor = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');

    // Convert search query to a vector embedding
    const output = await extractor(searchQuery, { pooling: 'mean', normalize: true });
    const queryEmbedding = Array.from(output.data as unknown as number[]);
    const vectorString = toVectorString(queryEmbedding);

    // 1. Get the top 20 most similar frame IDs and their similarity scores
    const rankedFrames = await prisma.$queryRaw<RawQueryResult[]>`
      SELECT 
        f.id,
        1 - (f."clipEmbedding" <=> ${vectorString}::vector) AS similarity
      FROM "VideoFrame" f
      ORDER BY f."clipEmbedding" <=> ${vectorString}::vector ASC
      LIMIT 20;
    `;

    if (rankedFrames.length === 0) {
      const res: SearchResponse = { success: true, data: [] };
      return NextResponse.json(res);
    }
    
    const frameIds = rankedFrames.map((frame) => frame.id);
    const similarityMap = new Map(rankedFrames.map((frame) => [frame.id, frame.similarity]));

    // 2. Fetch the full data for these frames, including video and object relations
    const fullFrames = await prisma.videoFrame.findMany({
      where: {
        id: { in: frameIds },
      },
      include: {
        video: true,
        objects: true,
      },
    });

    // 3. Combine the full data with the similarity scores
    const results: SearchResultItem[] = fullFrames
      .map((frame) => ({
        frame: frame as SearchResultItem['frame'], // Cast to include relations
        similarity: similarityMap.get(frame.id) ?? 0,
      }))
      // 4. Sort the final results again, as findMany doesn't preserve the original order
      .sort((a, b) => b.similarity - a.similarity);

    const res: SearchResponse = { success: true, data: results };
    return NextResponse.json(res);
  } catch (error) {
    console.error('Lỗi khi tìm kiếm:', error);
    const res: SearchResponse = { success: false, error: 'Đã xảy ra lỗi hệ thống' };
    return NextResponse.json(res, { status: 500 });
  }
}

