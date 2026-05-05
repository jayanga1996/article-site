'use client';

import Link from 'next/link';
import { useAuth } from '@/lib/auth';

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();

  return (
    <nav className="sticky top-0 z-50 border-b border-white/70 bg-white/72 px-4 py-4 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 rounded-2xl border border-slate-200/70 bg-white/88 px-4 py-3 shadow-[0_14px_36px_rgba(148,163,184,0.12)] md:px-6">
        <div className="flex items-center">
          <Link
            href="/"
            className="rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-500 to-violet-600 px-4 py-2.5 text-sm font-bold tracking-tight text-white shadow-[0_10px_24px_rgba(99,102,241,0.28)] md:text-base"
            style={{ letterSpacing: '-0.4px' }}
          >
            <span className="block leading-none">Dilans</span>
            <span className="block leading-none">Notes</span>
          </Link>
        </div>

        <div className="hidden flex-1 justify-center md:flex">
          {isAdmin && (
            <ul className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50/80 p-1.5">
              <li>
                <Link
                  href="/article/new"
                  className="rounded-full px-5 py-2 text-sm font-semibold text-blue-700 transition-all duration-200 hover:bg-white hover:text-blue-600 hover:shadow-sm"
                >
                  New Article
                </Link>
              </li>
              <li>
                <Link
                  href="/admin/articles"
                  className="rounded-full px-5 py-2 text-sm font-semibold text-slate-700 transition-all duration-200 hover:bg-white hover:text-blue-600 hover:shadow-sm"
                >
                  Admin
                </Link>
              </li>
            </ul>
          )}
        </div>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              <div className="hidden md:flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-2">
                <div className="h-7 w-7 rounded-full bg-gradient-to-br from-blue-600 to-violet-600 text-white text-xs font-bold flex items-center justify-center">
                  {user.username.slice(0, 1).toUpperCase()}
                </div>
                <div className="text-sm font-semibold text-slate-700">{user.username}</div>
                <div className="text-xs font-semibold text-slate-500">{user.role}</div>
              </div>
              <button
                type="button"
                onClick={logout}
                className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-slate-800"
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
