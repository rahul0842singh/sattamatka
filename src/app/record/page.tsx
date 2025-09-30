'use client';

import Head from 'next/head';
import Link from 'next/link';
import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000';

const pad = (n: number) => String(n).padStart(2, '0');

// IST today / yesterday as YYYY-MM-DD
function todayIST(): string {
  const now = new Date();
  const utc = now.getTime() + now.getTimezoneOffset() * 60000;
  const ist = new Date(utc + 5.5 * 60 * 60000);
  return `${ist.getFullYear()}-${pad(ist.getMonth() + 1)}-${pad(ist.getDate())}`;
}
function yesterdayIST(): string {
  const now = new Date();
  const utc = now.getTime() + now.getTimezoneOffset() * 60000;
  const ist = new Date(utc + 5.5 * 60 * 60000);
  ist.setDate(ist.getDate() - 1);
  return `${ist.getFullYear()}-${pad(ist.getMonth() + 1)}-${pad(ist.getDate())}`;
}

// minutes-from-midnight → "HH:mm"
function minutesToHHMM(min: number) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${pad(h)}:${pad(m)}`;
}

// "Fri. 26th" formatting
function ordinalSuffix(n: number) {
  const j = n % 10, k = n % 100;
  if (k >= 11 && k <= 13) return 'th';
  if (j === 1) return 'st';
  if (j === 2) return 'nd';
  if (j === 3) return 'rd';
  return 'th';
}
function formatDayOrdinal(dateStr: string) {
  const [Y, M, D] = dateStr.split('-').map((x) => parseInt(x, 10));
  const d = new Date(Date.UTC(Y, M - 1, D));
  const wk = d.toLocaleDateString('en-IN', { weekday: 'short', timeZone: 'Asia/Kolkata' });
  return `${wk}. ${D}${ordinalSuffix(D)}`;
}

// Slugify game name for hrefs
function slugify(name: string) {
  return name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

// GET helper
async function getJSON<T>(path: string): Promise<T> {
  const url = `${API_BASE}${path}`;
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`GET ${url} -> ${res.status} ${res.statusText} ${body}`);
  }
  return res.json() as Promise<T>;
}

// ============================== TYPES (minimal) ==============================
type GameDoc = {
  _id: string;
  name: string;   // e.g., "DESAWAR"
  code: string;   // e.g., "DESAWAR"
  orderIndex: number;
  isActive: boolean;
  defaultTime?: string | null;
};

type TimewiseRow = {
  slotMin: number;                 // minutes-from-midnight, ascending
  values: Record<string, string>;  // { [gameCode]: "89"|"XX"|"--" }
};

type TimewiseResp = {
  ok: boolean;
  data: {
    dateStr: string;
    games: GameDoc[];
    rows: TimewiseRow[];
  };
};

type SnapshotResp = {
  ok: boolean;
  data: {
    dateStr: string;
    time: string; // "HH:mm"
    values: Record<string, string>; // per gameCode final value
  };
};

// games payload is { data: { games: [...] } }
type GamesResp = { ok: boolean; data: { games: GameDoc[] } };

type MonthlyResp = {
  ok: boolean;
  data: {
    year: number;
    month: number; // 1..12
    games: string[]; // game codes included in each row
    rows: Array<{ dateStr: string } & Record<string, string>>; // e.g. {dateStr:"2025-09-01", DESAWAR:"66", GALI:"57", ...}
  };
};

// ============================== PAGE WRAPPER (Suspense) ==============================
export default function RecordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading…</div>}>
      <RecordPageInner />
    </Suspense>
  );
}

// ============================== INNER (uses useSearchParams) ==============================
type Row = { name: string; time: string; fri: string; sat: string; href: string };

const CORE_SET_NAMES = ['DESAWAR', 'SHRI GANESH', 'FARIDABAD', 'GHAZIABAD', 'GALI'] as const;

function RecordPageInner() {
  const searchParams = useSearchParams();
  const rawGameParam = (searchParams.get('game') || 'NEW PUNJAB').trim();

  const dateToday = useMemo(() => todayIST(), []);
  const dateYesterday = useMemo(() => yesterdayIST(), []);

  // Month being viewed in the Monthly section (defaults to current month)
  const [viewYear, setViewYear] = useState<number>(() => parseInt(dateToday.split('-')[0], 10));
  const [viewMonth, setViewMonth] = useState<number>(() => parseInt(dateToday.split('-')[1], 10));

  const [updatedAt, setUpdatedAt] = useState<string>(() => {
    const now = new Date();
    const utc = now.getTime() + now.getTimezoneOffset() * 60000;
    const ist = new Date(utc + 5.5 * 60 * 60000);
    return ist.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
  });

  // data state
  const [games, setGames] = useState<GameDoc[]>([]);
  const [snapY, setSnapY] = useState<Record<string, string>>({});
  const [snapT, setSnapT] = useState<Record<string, string>>({});
  const [lastSlotY, setLastSlotY] = useState<Record<string, number | null>>({});
  const [lastSlotT, setLastSlotT] = useState<Record<string, number | null>>({});
  const [monthlyRows, setMonthlyRows] = useState<Array<{ dateStr: string } & Record<string, string>>>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [err, setErr] = useState<string | null>(null);
  const [monthLoading, setMonthLoading] = useState<boolean>(false); // loader for month picker

  // fetch base data (games, timewise, snapshots)
  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        setErr(null);

        // 1) Games
        const gamesRes = await getJSON<GamesResp>('/api/v1/games');
        const gameList = (gamesRes.data?.games || []).sort((a, b) => (a.orderIndex ?? 999) - (b.orderIndex ?? 999));
        setGames(gameList);

        // 2) Timewise yesterday + today → latest slot per game where value != "XX" | "--"
        const [twY, twT]: [TimewiseResp, TimewiseResp] = await Promise.all([
          getJSON<TimewiseResp>(`/api/v1/results/timewise?dateStr=${dateYesterday}`),
          getJSON<TimewiseResp>(`/api/v1/results/timewise?dateStr=${dateToday}`),
        ]);

        const codes = gameList.map((g) => g.code);
        const computeLast = (rows: TimewiseRow[], wantedCodes: string[]) => {
          const latest: Record<string, number | null> = {};
          for (const c of wantedCodes) latest[c] = null;
          for (const r of rows || []) {
            for (const c of wantedCodes) {
              const v = r.values?.[c] ?? 'XX';
              if (v !== 'XX' && v !== '--') latest[c] = r.slotMin; // rows asc → last seen is latest
            }
          }
          return latest;
        };
        setLastSlotY(computeLast(twY.data?.rows || [], codes));
        setLastSlotT(computeLast(twT.data?.rows || [], codes));

        // 3) Snapshots at 23:59 for both days (final values per game)
        const [ssY, ssT]: [SnapshotResp, SnapshotResp] = await Promise.all([
          getJSON<SnapshotResp>(`/api/v1/results/snapshot?dateStr=${dateYesterday}&time=23:59`),
          getJSON<SnapshotResp>(`/api/v1/results/snapshot?dateStr=${dateToday}&time=23:59`),
        ]);
        setSnapY(ssY.data?.values || {});
        setSnapT(ssT.data?.values || {});

        // updated at
        const now = new Date();
        const utc = now.getTime() + now.getTimezoneOffset() * 60000;
        const ist = new Date(utc + 5.5 * 60 * 60000);
        setUpdatedAt(
          ist.toLocaleString('en-IN', {
            timeZone: 'Asia/Kolkata',
            year: 'numeric',
            month: 'long',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
          })
        );
      } catch (e: unknown) {
        console.error('[RecordPage] Load error:', e);
        setErr(e instanceof Error ? e.message : 'Failed to load data');
      } finally {
        setLoading(false);
      }
    })();
  }, [rawGameParam, dateToday, dateYesterday]);

  // resolve selected game (by display name or code)
  const selectedGame = useMemo(() => resolveSelectedGame(games, rawGameParam), [games, rawGameParam]);

  // Monthly table columns (real codes)
  const monthlyCodes = useMemo(() => {
    const sel = selectedGame?.code || 'GALI';
    const desired = ['DESAWAR', sel, 'FARIDABAD', 'GHAZIABAD', 'GALI'];
    const seen = new Set<string>();
    return desired.filter((c) => {
      if (seen.has(c)) return false;
      seen.add(c);
      return true;
    });
  }, [selectedGame?.code]);

  // keep a stable string for deps
  const monthlyCodesStr = useMemo(() => monthlyCodes.join(','), [monthlyCodes]);

  // Fetch monthly rows whenever viewYear/viewMonth or selected game changes
  useEffect(() => {
    (async () => {
      try {
        setMonthLoading(true);
        const monthly = await getJSON<MonthlyResp>(
          `/api/v1/results/monthly?year=${viewYear}&month=${viewMonth}&games=${encodeURIComponent(monthlyCodesStr)}`
        );
        setMonthlyRows(monthly.data?.rows || []);
      } catch (e: unknown) {
        console.error('[RecordPage] Monthly load error:', e);
        setMonthlyRows([]); // show empty / crosses
      } finally {
        setMonthLoading(false);
      }
    })();
  }, [viewYear, viewMonth, monthlyCodesStr]);

  // Title strings
  const gameTitle = useMemo(() => toTitle(selectedGame?.name || rawGameParam), [selectedGame, rawGameParam]);
  const slug = useMemo(() => slugify(gameTitle), [gameTitle]);
  const pageTitle = `${gameTitle} Satta Matka Result Record Chart Of ${longMonthYearFromParts(viewYear, viewMonth)}`;
  const pageDesc = `Super Fast And Live ${gameTitle} Satta Matka Result Record Chart Of ${longMonthYearFromParts(viewYear, viewMonth)}`;

  // Ensure tab title updates even on client navigation
  useEffect(() => {
    document.title = pageTitle;
  }, [pageTitle]);

  // Build the 5-row “detail” block
  const detailRows: Row[] = useMemo(() => {
    if (games.length === 0) return [];

    const byName = new Map<string, GameDoc>();
    for (const g of games) byName.set(g.name.toUpperCase(), g);

    const coreExisting = CORE_SET_NAMES.map((n) => byName.get(n)).filter(Boolean) as GameDoc[];
    const sel = selectedGame;
    const isCore = sel ? CORE_SET_NAMES.includes(sel.name.toUpperCase() as (typeof CORE_SET_NAMES)[number]) : false;

    const ordered: GameDoc[] = isCore
      ? coreExisting
      : [
          ...coreExisting.filter((g) => g.name.toUpperCase() === 'DESAWAR'),
          ...(sel && !coreExisting.find((g) => g.name.toUpperCase() === sel.name.toUpperCase()) ? [sel] : []),
          ...(['FARIDABAD', 'GHAZIABAD', 'GALI'] as const)
            .map((n) => coreExisting.find((g) => g.name.toUpperCase() === n))
            .filter(Boolean) as GameDoc[],
        ];

    const seen = new Set<string>();
    const finalGames: GameDoc[] = [];
    for (const g of ordered) {
      if (seen.has(g.code)) continue;
      seen.add(g.code);
      finalGames.push(g);
      if (finalGames.length === 5) break;
    }
    if (finalGames.length < 5) {
      for (const g of games) {
        if (seen.has(g.code)) continue;
        finalGames.push(g);
        seen.add(g.code);
        if (finalGames.length === 5) break;
      }
    }

    return finalGames.map((g) => {
      const code = g.code;
      const yVal = snapY[code] ?? 'XX';
      const tVal = snapT[code] ?? 'XX';

      const ySlot = lastSlotY[code];
      const tSlot = lastSlotT[code];

      const timeBadge =
        tSlot != null ? minutesToHHMM(tSlot) : ySlot != null ? minutesToHHMM(ySlot) : g.defaultTime || '--';

      return {
        name: g.name,
        time: timeBadge,
        fri: yVal,
        sat: tVal,
        href: `/record?game=${encodeURIComponent(g.name)}`,
      };
    });
  }, [games, selectedGame, snapY, snapT, lastSlotY, lastSlotT]);

  // Pretty long formats for heading bar
  const longToday = useMemo(() => prettyLong(dateToday), [dateToday]);
  const longYest = useMemo(() => prettyLong(dateYesterday), [dateYesterday]);
  const shortToday = useMemo(() => formatDayOrdinal(dateToday), [dateToday]);
  const shortYest = useMemo(() => formatDayOrdinal(dateYesterday), [dateYesterday]);

  return (
    <>
      <Head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href={`https://demo95.codehap.in/${slug}-satta-result-chart`} />
        <meta name="robots" content="index, follow" />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDesc} />
        <meta property="og:image" content="https://demo95.codehap.in" />
        <meta property="og:url" content={`https://demo95.codehap.in/${slug}-satta-result-chart`} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={pageDesc} />
      </Head>

      <main className="min-h-screen bg-[#eeeeee] text-black">
        <div className="max-w-[1000px] mx-auto px-3 sm:px-4">
          {/* Ad box */}
          <div
            className="my-4"
            style={{ background: '#52565e', color: '#fff', height: 90, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            Ads Place 2
          </div>

          <div className="border border-neutral-200 bg-white">
            {/* Title bar + updated (dynamic dates) */}
            <div className="bg-[#1f1f1f] text-white text-center font-semibold py-3">
              {gameTitle.toUpperCase()} Satta Matka Result of {longToday} &amp; {longYest}
            </div>
            <div className="bg-[#dbeafe] text-center text-sm sm:text-base py-3">
              {loading ? 'Loading...' : err ? `Error: ${err}` : <>Updated : {updatedAt}</>}
            </div>

            {/* Top table (dynamic 5 rows, values from API) */}
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-base">
                <thead>
                  <tr className="bg-[#6d3fe6] text-white">
                    <th className="px-4 py-3 text-left border-r border-white/20">Game List</th>
                    <th className="px-4 py-3 text-center border-r border-white/20">{shortYest}</th>
                    <th className="px-4 py-3 text-center">{shortToday}</th>
                  </tr>
                </thead>
                <tbody>
                  {detailRows.map((row, i) => (
                    <tr key={row.name} className={i % 2 ? 'bg-[#fafafa]' : 'bg-white'}>
                      <td className="px-4 py-4 align-top border-t border-neutral-200">
                        <div className="text-lg font-semibold tracking-wide">
                          <Link href={row.href} title={`${row.name} Record`} prefetch={false}>
                            {row.name}
                          </Link>
                        </div>
                        <div className="mt-1 text-xs text-neutral-700 flex items-center gap-2">
                          {row.time}
                          <Link className="text-[#7c3aed] hover:underline" href={row.href} title="Record Chart" prefetch={false}>
                            Record Chart
                          </Link>
                        </div>
                      </td>

                      {/* Yesterday */}
                      <td className="border-t border-neutral-200 text-center">
                        <div className="text-2xl font-extrabold">{row.fri}</div>
                      </td>

                      {/* Today */}
                      <td className="border-t border-neutral-200 text-center">
                        <div className="text-2xl font-extrabold">{row.sat}</div>
                      </td>
                    </tr>
                  ))}

                  {!loading && !err && detailRows.length === 0 && (
                    <tr>
                      <td className="px-4 py-6 text-center text-neutral-500" colSpan={3}>
                        No games found. Seed or create games first.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Monthly heading bar */}
            <div className="mt-6 bg-[#1f1f1f] text-white text-center font-semibold py-3">
              {gameTitle} Satta Result Chart of {longMonthYearFromParts(viewYear, viewMonth)} with Gali, Desawer, Gaziabad, Faridabad and Shri Ganesh
            </div>

            {/* Monthly table */}
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-base">
                <thead>
                  <tr className="bg-[#6d3fe6] text-white">
                    <th className="px-4 py-3 text-left border-r border-white/20">DATE</th>
                    {monthlyCodes.map((code) => (
                      <th key={code} className="px-4 py-3 text-center border-r border-white/20">
                        {code}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {monthLoading ? (
                    <tr>
                      <td className="px-4 py-6 border-t border-neutral-200 text-center text-neutral-500" colSpan={1 + monthlyCodes.length}>
                        Loading month…
                      </td>
                    </tr>
                  ) : monthlyRows.length > 0 ? (
                    monthlyRows.map((r, i) => {
                      const d = r.dateStr.split('-')[2];
                      return (
                        <tr key={r.dateStr} className={i % 2 ? 'bg-[#f7f7f7]' : 'bg-white'}>
                          <td className="px-4 py-3 border-t border-neutral-200 font-semibold">{d}</td>
                          {monthlyCodes.map((code) => {
                            const val = r[code];
                            const display = val && val !== 'XX' ? val : '×';
                            return (
                              <td key={code} className="px-4 py-3 border-t border-neutral-200 text-center">
                                {display}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td className="px-4 py-6 border-t border-neutral-200 text-center text-neutral-500" colSpan={1 + monthlyCodes.length}>
                        No monthly data.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Bottom controls */}
            <div className="px-4">
              {/* Month picker that fetches in place */}
              <div className="mt-4 bg-[#dbeafe] rounded-sm px-4 py-3 flex flex-wrap items-center gap-3 text-sm">
                <div className="font-medium">Old Result:</div>
                <label htmlFor="yearMonthPicker">Select Year and Month:</label>
                <input
                  type="month"
                  id="yearMonthPicker"
                  min="2015-01"
                  max={new Date().toISOString().slice(0, 7)}
                  value={`${viewYear}-${pad(viewMonth)}`}
                  className="border border-neutral-300 rounded px-2 py-1 bg-white text-black"
                  onChange={(e) => {
                    const [y, m] = e.target.value.split('-').map(Number);
                    if (!Number.isNaN(y) && !Number.isNaN(m)) {
                      setViewYear(y);
                      setViewMonth(m);
                    }
                  }}
                />
              </div>

              {/* Ad bottom */}
              <div
                className="my-6"
                style={{ background: '#52565e', color: '#fff', height: 90, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                Ads Place 5
              </div>
            </div>
          </div>
        </div>

        {/* Sticky Refresh */}
        <button
          className="fixed bottom-5 right-5 bg-[#f97316] text-white px-3 py-2 rounded shadow hover:opacity-90"
          onClick={() => location.reload()}
          title="Refresh Page"
        >
          Refresh
        </button>
      </main>

      {/* Mobile-only text sizing (desktop unchanged) */}
      <style jsx global>{`
        @media (max-width: 640px) {
          .heading { font-size: 18px !important; font-weight: 600 !important; }
          table thead th { font-size: 14px !important; font-weight: 600 !important; }
          table tbody td { font-size: 14px !important; }
        }
      `}</style>
    </>
  );
}

// ============================== SMALL UTILS ==============================
function toTitle(s: string) {
  return s
    .split(' ')
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1).toLowerCase() : w))
    .join(' ');
}

function prettyLong(dateStr: string) {
  const [Y, M, D] = dateStr.split('-').map((x) => parseInt(x, 10));
  const d = new Date(Date.UTC(Y, M - 1, D, 0, 0, 0));
  return d.toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'Asia/Kolkata' });
}
function longMonthYearFromParts(year: number, month: number) {
  const d = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0));
  return d.toLocaleDateString('en-IN', { year: 'numeric', month: 'long', timeZone: 'Asia/Kolkata' });
}

function resolveSelectedGame(all: GameDoc[], raw: string): GameDoc | undefined {
  if (!raw) return undefined;
  const up = raw.toUpperCase().trim();
  let found = all.find((g) => g.name.toUpperCase() === up);
  if (found) return found;
  found = all.find((g) => g.code.toUpperCase() === up);
  if (found) return found;
  const compact = up.replace(/\s+/g, '');
  found = all.find((g) => g.name.toUpperCase().replace(/\s+/g, '') === compact);
  if (found) return found;
  return undefined;
}
