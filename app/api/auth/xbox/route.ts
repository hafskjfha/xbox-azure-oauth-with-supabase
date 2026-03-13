import { NextResponse, NextRequest } from 'next/server';
import { createSupabaseServerClient } from '../../../supabaseServer';
import { XboxAuth } from '../../../lib/xboxAuth';

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get('code');

    if (!code) {
        return NextResponse.json({ error: 'Missing code' }, { status: 400 });
    }

    const xboxAuth = new XboxAuth(
        process.env.NEXT_PUBLIC_XBOX_CLIENT_ID!,
        `${request.nextUrl.origin}/api/auth/xbox`,
        process.env.XBOX_CLIENT_SECRET!
    );

    const data = await xboxAuth.xboxLogin(code);

    const supabase = await createSupabaseServerClient();

    const {
        data: { user },
        error,
    } = await supabase.auth.getUser()
    if (error || !user) {
        return NextResponse.json({ error: 'User not authenticated' }, { status: 401 });
    }

    const {data: data2, error: error2} = await supabase.from('profile').upsert({
        id: user.id,
        xuid: data.xstsToken.DisplayClaims.xui[0].xid,
        xbox_user_tag: data.xstsToken.DisplayClaims.xui[0].gtg,
    })

    if (error2) {
        console.error("Failed to update profile:", error2);
        return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 });
    }

    console.log(data2);

    return NextResponse.redirect(`${request.nextUrl.origin}/`);
}