import { NextResponse } from 'next/server';
import { createInitialState } from '@/lib/mock-data';

export async function GET() {
  const state = createInitialState();
  return NextResponse.json({ users: state.users, teamStreak: state.teamStreak, mode: 'mock' });
}
