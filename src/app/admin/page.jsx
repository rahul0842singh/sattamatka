// app/admin/page.jsx
'use client';

import React, { useEffect, useState } from 'react';
import {
  Bell, Settings, Search, LogOut, ListOrdered, CalendarDays, Layers, UserSquare, Menu, X
} from 'lucide-react';
import { api, ENDPOINTS, clsx } from './_utils/api';

import TimeWise from './components/TimeWise';
import DayWise from './components/DayWise';
import GameList from './components/GameList';
import Profile from './components/Profile';

export default function AdminPage() {
  const [active, setActive] = useState('timewise'); // 'timewise' | 'daywise' | 'games' | 'profile'
  const [me, setMe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);
  const [navOpen, setNavOpen] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const meRes = await api(ENDPOINTS.me);
        if (!meRes?.data?.user) throw new Error('Unauthorized');
        if (!mounted) return;
        setMe(meRes.data.user);
      } catch (e) {
        setErr(e?.message || 'Failed to load');
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center bg-gradient-to-br from-rose-50 via-white to-amber-50 dark:from-neutral-900 dark:via-neutral-950 dark:to-neutral-900">
        <div className="rounded-2xl border border-neutral-200/70 bg-white/70 backdrop-blur px-6 py-5 shadow-[0_12px_40px_-20px_rgba(0,0,0,0.35)] dark:border-white/10 dark:bg-white/5">
          <div className="flex items-center gap-3">
            <span className="inline-block h-3 w-3 rounded-full bg-rose-500 animate-pulse" />
            <div className="text-sm font-medium text-neutral-700 dark:text-neutral-200">Loading admin…</div>
          </div>
        </div>
      </div>
    );
  }

  if (err) {
    return (
      <div className="min-h-screen grid place-items-center bg-rose-50 dark:bg-neutral-950">
        <div className="rounded-xl border border-rose-200/70 bg-white px-6 py-5 shadow-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">
          <div className="font-semibold mb-1">Failed to load</div>
          <div className="text-sm break-all">{String(err)}</div>
          <button
            className="mt-4 inline-flex items-center gap-2 rounded-md bg-rose-600 text-white px-3 py-2 text-sm hover:bg-rose-700"
            onClick={() => location.reload()}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const logout = async () => {
    await api(ENDPOINTS.logout, { method: 'POST' });
    window.location.href = '/login';
  };

  const NavButton = ({ id, icon: Icon, label }) => (
    <button
      onClick={() => {
        setActive(id);
        setNavOpen(false);
      }}
      className={clsx(
        'w-full flex items-center gap-3 px-4 py-2 rounded-lg transition outline-none focus:ring-2 focus:ring-white/30',
        active === id ? 'bg-white/15 shadow-inner' : 'hover:bg-white/10'
      )}
    >
      <Icon size={18} /> <span className="text-sm font-medium">{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
      {/* Mobile topbar */}
      <div className="md:hidden sticky top-0 z-40 bg-white/80 backdrop-blur border-b border-neutral-200 dark:bg-neutral-900/70 dark:border-neutral-800">
        <div className="h-14 px-4 flex items-center justify-between">
          <button
            className="h-9 w-9 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center justify-center"
            onClick={() => setNavOpen(true)}
            aria-label="Open navigation"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="text-sm font-semibold capitalize">{active.replace('wise',' wise')}</div>
          <button
            className="h-9 w-9 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center justify-center"
            onClick={logout}
            aria-label="Logout"
            title="Logout"
          >
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="flex">
        {/* Sidebar (desktop) */}
        <aside className="hidden md:flex md:w-64 lg:w-72 flex-col bg-gradient-to-b from-rose-600 to-rose-700 text-white min-h-screen sticky top-0">
          <div className="h-14 flex items-center gap-3 px-4 border-b border-white/10">
            <div className="h-8 w-8 rounded bg-white/20 flex items-center justify-center font-bold">S</div>
            <div className="font-semibold tracking-wide">Satta Admin</div>
          </div>
          <div className="p-4 space-y-2">
            <NavButton id="timewise" icon={ListOrdered} label="Time Wise" />
            <NavButton id="daywise" icon={CalendarDays} label="Day Wise" />
            <NavButton id="games" icon={Layers} label="Game List" />
            <NavButton id="profile" icon={UserSquare} label="Profile" />
          </div>
          <div className="mt-auto p-4 border-t border-white/10">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-full bg-white/20 flex items-center justify-center">
                <UserSquare size={18}/>
              </div>
              <div className="leading-tight">
                <div className="text-sm font-semibold">{me?.name || 'Admin'}</div>
                <div className="text-xs opacity-80">{me?.email}</div>
              </div>
              <button
                className="ml-auto inline-flex items-center gap-1 rounded-md bg-white/10 px-2.5 py-1.5 text-xs hover:bg-white/15"
                onClick={logout}
              >
                <LogOut size={14}/> Logout
              </button>
            </div>
          </div>
        </aside>

        {/* Mobile Drawer */}
        {navOpen && (
          <div className="md:hidden fixed inset-0 z-50">
            <div
              className="absolute inset-0 bg-black/30"
              onClick={() => setNavOpen(false)}
            />
            <div className="absolute left-0 top-0 h-full w-80 max-w-[85%] bg-gradient-to-b from-rose-600 to-rose-700 text-white shadow-2xl">
              <div className="h-14 flex items-center justify-between gap-3 px-4 border-b border-white/10">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded bg-white/20 flex items-center justify-center font-bold">S</div>
                  <div className="font-semibold tracking-wide">Satta Admin</div>
                </div>
                <button
                  className="h-9 w-9 rounded-lg hover:bg-white/10 flex items-center justify-center"
                  onClick={() => setNavOpen(false)}
                  aria-label="Close navigation"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="p-4 space-y-2">
                <NavButton id="timewise" icon={ListOrdered} label="Time Wise" />
                <NavButton id="daywise" icon={CalendarDays} label="Day Wise" />
                <NavButton id="games" icon={Layers} label="Game List" />
                <NavButton id="profile" icon={UserSquare} label="Profile" />
              </div>
              <div className="mt-auto p-4 border-t border-white/10 absolute bottom-0 left-0 right-0">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-full bg-white/20 flex items-center justify-center">
                    <UserSquare size={18}/>
                  </div>
                  <div className="leading-tight">
                    <div className="text-sm font-semibold">{me?.name || 'Admin'}</div>
                    <div className="text-xs opacity-80">{me?.email}</div>
                  </div>
                  <button
                    className="ml-auto inline-flex items-center gap-1 rounded-md bg-white/10 px-2.5 py-1.5 text-xs hover:bg-white/15"
                    onClick={logout}
                  >
                    <LogOut size={14}/> Logout
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Main */}
        <div className="flex-1 min-w-0">
          {/* Topbar (desktop) */}
          <header className="hidden md:block sticky top-0 z-30 bg-white/80 backdrop-blur border-b border-neutral-200 dark:bg-neutral-900/70 dark:border-neutral-800">
            <div className="h-14 px-4 lg:px-6 flex items-center justify-between gap-4">
              <div className="text-sm text-neutral-500 dark:text-neutral-400 capitalize">
                {active.replace('wise',' wise')}
              </div>
              <div className="flex items-center gap-2">
                <button className="h-9 w-9 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center justify-center">
                  <Settings className="h-5 w-5" />
                </button>
                <button className="h-9 w-9 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center justify-center">
                  <Bell className="h-5 w-5" />
                </button>
                <div className="hidden sm:flex relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
                  <input
                    placeholder="Search…"
                    className="pl-10 pr-3 h-9 w-64 rounded-lg border border-neutral-200 bg-neutral-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-500/20 dark:border-neutral-800 dark:bg-neutral-900"
                  />
                </div>
              </div>
            </div>
          </header>

          {/* Body */}
          <main className="p-4 lg:p-6 space-y-6">
            {active === 'timewise' && <TimeWise />}
            {active === 'daywise'  && <DayWise />}
            {active === 'games'    && <GameList />}
            {active === 'profile'  && <Profile me={me} />}
          </main>
        </div>
      </div>
    </div>
  );
}
