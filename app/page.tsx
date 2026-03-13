"use client";

import { supabase } from "./supabaseClient";
import { useState, useEffect } from "react";
import { redirect } from "next/navigation";
import { getXboxAuthUrl } from "./lib/xboxAuth";

export default function Home() {
  const [session, setSession] = useState<any>(null);
  const [isNewUser, setIsNewUser] = useState(false);
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    if (!session) return;

    const f = async () => {
      const {data, error} = await supabase.from('profile').select('*').eq('id', session.user.id).maybeSingle();
      if (error) return;
      if (!data) {
        setIsNewUser(true);
      } else {
        setProfile(data);
      }
    };
    f();

  },[session]);

  const handleXboxLogin = async () => {
    const authorizeUrl = getXboxAuthUrl({
      clientId: process.env.NEXT_PUBLIC_XBOX_CLIENT_ID!,
      redirectUri: `${window.location.origin}/api/auth/xbox`
    });
    redirect(authorizeUrl);
  }
  

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, [supabase.auth]);

  const handleLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/api/auth/callback`,
      },
    });
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-24">
      <h1 className="text-4xl font-bold mb-8">google Login Test</h1>
      
      {session ? (
        <div className="flex flex-col items-center gap-4 w-full max-w-2xl">
          <p className="text-xl">Logged in as: {session.user?.email}</p>
          {profile && (
            <div className="p-4 bg-gray-100 text-black dark:text-white dark:bg-gray-800 rounded-md w-full overflow-auto">
              <h2 className="font-bold mb-2">Profile Data:</h2>
              <pre className="text-xs">{JSON.stringify(profile, null, 2)}</pre>
            </div>
          )}
          <div className="p-4 bg-gray-100 text-black dark:text-white dark:bg-gray-800 rounded-md w-full overflow-auto">
            <h2 className="font-bold mb-2">Session Data:</h2>
            <pre className="text-xs">{JSON.stringify(session, null, 2)}</pre>
          </div>
          <button
            onClick={handleLogout}
            className="px-4 py-2 mt-4 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
          >
            Sign Out
          </button>
          {isNewUser && (
            <button
              onClick={handleXboxLogin}
              className="px-6 py-3 mt-4 bg-[#107C10] text-white rounded-lg font-semibold hover:bg-[#0b580b] transition-colors flex items-center justify-center gap-2 shadow-lg"
            >
              Xbox 계정 연결하기
            </button>
          )}
        </div>
      ) : (
        <button
          onClick={handleLogin}
          className="px-6 py-3 bg-[#107C10] text-white rounded-lg font-semibold hover:bg-[#0b580b] transition-colors flex items-center gap-2 shadow-lg"
        >
          Sign in with Google
        </button>
      )}
    </div>
  );
}
