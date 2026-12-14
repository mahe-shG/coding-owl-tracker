import { NextResponse } from 'next/server';

export async function POST() {
  return NextResponse.json({
    ok: true,
    mode: 'mock',
    message: 'Mock sync endpoint ready. Frontend delegates to src/lib/api-client.ts + localStorage.',
    syncedAt: new Date().toISOString(),
  });
}
