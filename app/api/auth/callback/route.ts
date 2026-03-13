import { createSupabaseServerClient } from '@/app/supabaseServer';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
    try {
        const supabase = await createSupabaseServerClient();

        const searchParams = new URL(request.url).searchParams;
        const code = searchParams.get('code');
        if (!code) {
            return NextResponse.json({ error: 'Authorization code is missing' }, { status: 400 });
        }

        const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
        if (exchangeError) {
            console.error('Error exchanging authorization code for session:', exchangeError);
            return NextResponse.json({ error: 'Failed to exchange authorization code' }, { status: 500 });
        }

        return NextResponse.redirect(`${request.nextUrl.origin}/`);

    } catch (error) {
        console.error('Error during authentication callback:', error);
        return NextResponse.json({ error: 'Authentication failed' }, { status: 500 });
    }
}