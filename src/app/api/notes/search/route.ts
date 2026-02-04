import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

function normalizeText(text: string): string {
  return text.toLowerCase().trim().replace(/\s+/g, ' ');
}

function calculateRelevanceScore(note: any, query: string): number {
  const normalizedTitle = normalizeText(note.title);
  const normalizedContent = normalizeText(note.content);
  const normalizedQuery = normalizeText(query);
  
  let score = 0;
  
  // Exact title match gets highest score
  if (normalizedTitle === normalizedQuery) {
    score += 100;
  }
  
  // Title contains query gets high score
  if (normalizedTitle.includes(normalizedQuery)) {
    score += 50;
  }
  
  // Content contains query gets medium score
  if (normalizedContent.includes(normalizedQuery)) {
    score += 25;
  }
  
  // Partial word matching (e.g., "Meet" matches "meeting")
  const queryWords = normalizedQuery.split(' ');
  const titleWords = normalizedTitle.split(' ');
  const contentWords = normalizedContent.split(' ');
  
  for (const queryWord of queryWords) {
    for (const titleWord of titleWords) {
      if (titleWord.includes(queryWord) || queryWord.includes(titleWord)) {
        score += 10;
      }
    }
    
    for (const contentWord of contentWords) {
      if (contentWord.includes(queryWord) || queryWord.includes(contentWord)) {
        score += 5;
      }
    }
  }
  
  return score;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');

    // Validate query parameter
    if (!query) {
      return NextResponse.json(
        { error: 'Search query is required. Use ?q=your-search-term' },
        { status: 400 }
      );
    }

    const trimmedQuery = query.trim();
    if (!trimmedQuery) {
      return NextResponse.json(
        { error: 'Search query cannot be empty' },
        { status: 400 }
      );
    }

    // Get all notes
    const allNotes = await db.note.findMany();

    // Filter and rank notes based on relevance
    const matchingNotes = allNotes
      .map(note => ({
        ...note,
        relevanceScore: calculateRelevanceScore(note, trimmedQuery)
      }))
      .filter(note => note.relevanceScore > 0)
      .sort((a, b) => {
        // Sort by relevance score first, then by updated_at
        if (b.relevanceScore !== a.relevanceScore) {
          return b.relevanceScore - a.relevanceScore;
        }
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      });

    return NextResponse.json({
      query: trimmedQuery,
      count: matchingNotes.length,
      notes: matchingNotes
    });

  } catch (error) {
    console.error('Error searching notes:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}