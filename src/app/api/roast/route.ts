import { NextResponse } from 'next/server';

export async function POST() {
  return NextResponse.json({
    ok: true,
    mode: 'mock',
    message: 'Gemini roast + Discord alert stub ready.',
  });
}
