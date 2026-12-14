import { NextResponse } from 'next/server';
import { createInitialState } from '@/lib/mock-data';

export async function GET() {
  const state = createInitialState();
  return NextResponse.json({ incidents: state.wallOfShame, mode: 'mock' });
}
