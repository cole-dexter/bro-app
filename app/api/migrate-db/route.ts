import { env } from 'cloudflare:workers';
import { NextRequest, NextResponse } from 'next/server';
import { runMigrations } from 'app/db-migration';

type MigrationEnv = {
  AUTH_SECRET?: string;
};

export async function POST(request: NextRequest) {
  try {
    const cfEnv = env as unknown as MigrationEnv;
    const expectedSecret = (cfEnv?.AUTH_SECRET ?? process.env.AUTH_SECRET)?.trim();
    const authHeader = request.headers.get('authorization');

    if (!expectedSecret || authHeader !== `Bearer ${expectedSecret}`) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    await runMigrations();

    return NextResponse.json({
      success: true,
      message: 'Database migration completed successfully',
    });
  } catch (error) {
    console.error('Migration error:', error);
    return NextResponse.json(
      { error: 'Migration failed' },
      { status: 500 }
    );
  }
}
