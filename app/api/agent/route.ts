import { NextResponse } from 'next/server';

// Agent route - fallback: trả về query gốc (không cần API key)
// Nếu có OPENAI_API_KEY, bạn có thể uncomment code cũ để dùng AI Agent.
export async function POST(req: Request) {
  try {
    const { query } = await req.json();

    if (!query) {
      return NextResponse.json(
        { error: 'Query is required.' },
        { status: 400 }
      );
    }

    // Fallback: trả về query gốc dưới dạng JSON array
    // Nếu có API key, hãy dùng OpenAI để mở rộng query
    return NextResponse.json([query]);
  } catch (error) {
    console.error('Error in agent route:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

