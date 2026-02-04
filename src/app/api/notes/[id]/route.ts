import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

function trimAndValidateString(str: string, fieldName: string): string {
  const trimmed = str.trim();
  
  if (!trimmed) {
    throw new Error(`${fieldName} cannot be empty`);
  }
  
  return trimmed;
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await request.json();

    // Check if note exists
    const existingNote = await db.note.findUnique({
      where: { id },
    });

    if (!existingNote) {
      return NextResponse.json(
        { error: 'Note not found' },
        { status: 404 }
      );
    }

    // Track if any changes were made
    let hasChanges = false;
    const updateData: any = {};

    // Handle title update if provided
    if (body.title !== undefined) {
      if (typeof body.title !== 'string') {
        return NextResponse.json(
          { error: 'title must be a string' },
          { status: 400 }
        );
      }

      const trimmedTitle = trimAndValidateString(body.title, 'title');
      if (trimmedTitle !== existingNote.title) {
        updateData.title = trimmedTitle;
        hasChanges = true;
      }
    }

    // Handle content update if provided
    if (body.content !== undefined) {
      if (typeof body.content !== 'string') {
        return NextResponse.json(
          { error: 'content must be a string' },
          { status: 400 }
        );
      }

      const trimmedContent = trimAndValidateString(body.content, 'content');
      if (trimmedContent !== existingNote.content) {
        updateData.content = trimmedContent;
        hasChanges = true;
      }
    }

    // If no changes were made, return meaningful response
    if (!hasChanges) {
      return NextResponse.json(
        { 
          message: 'No changes detected. Note remains unchanged.',
          note: existingNote
        },
        { status: 200 }
      );
    }

    // Update the note (updatedAt will be automatically updated by Prisma)
    const updatedNote = await db.note.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({
      message: 'Note updated successfully',
      note: updatedNote
    });

  } catch (error) {
    console.error('Error updating note:', error);
    
    if (error instanceof Error) {
      if (error.message.includes('cannot be empty')) {
        return NextResponse.json(
          { error: error.message },
          { status: 400 }
        );
      }
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}