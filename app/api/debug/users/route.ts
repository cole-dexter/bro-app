import { NextRequest, NextResponse } from 'next/server';
import { getUserById } from 'app/db';

export async function GET(request: NextRequest) {
  try {
    // This is a debug endpoint - in production, you'd want to restrict access
    console.log('Debug: Checking users in database');
    
    // Get a sample user to see the structure
    const sampleUser = await getUserById(1);
    console.log('Sample user with ID 1:', sampleUser);
    
    return NextResponse.json({
      debug: true,
      sampleUser,
      message: 'Check server logs for user data'
    });
    
  } catch (error) {
    console.error('Debug users error:', error);
    return NextResponse.json(
      { error: 'Debug failed', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
