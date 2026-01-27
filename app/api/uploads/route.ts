// File location: app/api/upload/route.ts
import { NextRequest, NextResponse } from 'next/server';

/**
 * POST /api/upload
 * Handles resume file upload
 * Supports PDF / DOC / DOCX
 */
export async function POST(request: NextRequest) {
  try {
    // Get formData from frontend
    const formData = await request.formData();

    // Retrieve the 'resume' field
    const file = formData.get('resume') as File | null;

    if (!file) {
      return NextResponse.json(
        { error: 'No file uploaded' },
        { status: 400 }
      );
    }

    // Get file information
    const filename = file.name;
    const size = file.size;

    // Read file content as ArrayBuffer (can be saved to DB or cloud storage)
    const arrayBuffer = await file.arrayBuffer();

    // Log file information to console for testing
    console.log(`Uploaded file: ${filename}, size: ${size} bytes`);

    // Return success message
    return NextResponse.json({
      message: 'Resume uploaded successfully',
      filename,
      size,
    });
  } catch (error) {
    console.error('Upload failed', error);
    return NextResponse.json(
      { error: 'Upload failed' },
      { status: 500 }
    );
  }
}
