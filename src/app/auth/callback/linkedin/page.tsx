'use client';

import React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { apiJson, isApiError } from '@/lib/api';
import { useAuth } from '@/lib/auth';

export default function LinkedInCallbackPage() {
  const router = useRouter();
  const params = useSearchParams();
  const { setSession } = useAuth();

  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const code = params.get('code');
    const state = params.get('state');
    const expected = sessionStorage.getItem('oauth_state_linkedin');
    sessionStorage.removeItem('oauth_state_linkedin');
    if (!code) {
      setError('Missing code');
      return;
    }
    if (!state || !expected || state !== expected) {
      setError('Invalid state');
      return;
    }

    const redirectUri = `${window.location.origin}/auth/callback/linkedin`;
    apiJson<{ access: string; refresh: string }>(
      '/api/auth/social/linkedin/',
      { code, redirect_uri: redirectUri },
      {}
    )
      .then(async (tokens) => {
        await setSession(tokens);
        router.replace('/');
      })
      .catch((err: unknown) => {
        if (isApiError(err) && typeof err.data === 'object' && err.data && 'detail' in err.data) {
          setError(String((err.data as Record<string, unknown>).detail));
          return;
        }
        setError('LinkedIn sign-in failed');
      });
  }, [params, router, setSession]);

  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <h1 className="text-2xl font-bold mb-2">Signing you in…</h1>
      <p className="text-slate-600">Please wait.</p>
      {error && <p className="mt-6 text-red-600">{error}</p>}
    </div>
  );
}

