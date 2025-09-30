'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';

// ========== CONFIG ==========
const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000';

// Helper: zero-pad
const pad = (n: number) => String(n).padStart(2, '0');

/** Get today's date in IST (Asia/Kolkata) as YYYY-MM-DD */
function todayIST(): string {
  const now = new Date();
  const utc = now.getTime() + now.getTimezoneOffset() * 60000;
  const ist = new Date(utc + 5.5 * 60 * 60000);
  return `${ist.getFullYear()}-${pad(ist.getMonth() + 1)}-${pad(ist.getDate())}`;
}

/** Get yesterday date (IST) as YYYY-MM-DD */
function yesterdayIST(): string {
  const now = new Date();
  const utc = now.getTime() + now.getTimezoneOffset() * 60000;
  const ist = new Date(utc + 5.5 * 60 * 60000);
  ist.setDate(ist.getDate() - 1);
  return `${ist.getFullYear()}-${pad(ist.getMonth() + 1)}-${pad(ist.getDate())}`;
}

/** Convert minutes-from-midnight to HH:mm (24h) */
function minutesToHHMM(min: number) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${pad(h)}:${pad(m)}`;
}

/** Fetch JSON helper with basic error surfacing */
async function getJSON<T>(path: string): Promise<T> {
  const url = `${API_BASE}${path}`;
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`GET ${url} -> ${res.status} ${res.statusText} ${text}`);
  }
  return res.json() as Promise<T>;
}

/** Types (minimal) */
type GameDoc = {
  _id: string;
  name: string;
  code: string;
  orderIndex?: number;
  isActive?: boolean;
  defaultTime?: string | null;
};

type TimewiseRow = {
  time: number;
  slotMin: number;
  values: Record<string, string>;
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
    time: string;
    values: Record<string, string>;
  };
};

type GamesResp = { ok: boolean; data: { games: GameDoc[] } };

type MonthlyResp = {
  ok: boolean;
  data: {
    year: number;
    month: number;
    games: string[]; // codes
    rows: Array<{ dateStr: string } & Record<string, string>>;
  };
};

export default function ResultsPage() {
  /** dates & labels (IST) */
  const dateToday = useMemo(() => todayIST(), []);
  const dateYesterday = useMemo(() => yesterdayIST(), []);
  const [updatedAt, setUpdatedAt] = useState<string>(() => {
    const now = new Date();
    const utc = now.getTime() + now.getTimezoneOffset() * 60000;
    const ist = new Date(utc + 5.5 * 60 * 60000);
    return ist.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
  });

  /** data state */
  const [games, setGames] = useState<GameDoc[]>([]);
  const [snapshotToday, setSnapshotToday] = useState<Record<string, string>>({});
  const [snapshotYesterday, setSnapshotYesterday] = useState<Record<string, string>>({});
  const [latestTimePerGameToday, setLatestTimePerGameToday] = useState<Record<string, number | null>>({});
  const [latestTimePerGameYesterday, setLatestTimePerGameYesterday] = useState<Record<string, number | null>>({});
  const [monthlyRows, setMonthlyRows] = useState<Array<{ dateStr: string } & Record<string, string>>>([]);

  const [loading, setLoading] = useState<boolean>(true);
  const [err, setErr] = useState<string | null>(null);

  /** load all data */
  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        setErr(null);

        // 1) Games
        const gamesRes = await getJSON<GamesResp>('/api/v1/games');
        const gameList = (gamesRes.data?.games || []).sort((a, b) => (a.orderIndex ?? 999) - (b.orderIndex ?? 999));
        setGames(gameList);

        // 2) Timewise for yesterday & today
        const [twY, twT]: [TimewiseResp, TimewiseResp] = await Promise.all([
          getJSON<TimewiseResp>(`/api/v1/results/timewise?dateStr=${dateYesterday}`),
          getJSON<TimewiseResp>(`/api/v1/results/timewise?dateStr=${dateToday}`),
        ]);

        const computeLastSlotByGame = (rows: TimewiseRow[], codes: string[]) => {
          const latest: Record<string, number | null> = {};
          for (const c of codes) latest[c] = null;
          for (const row of rows || []) {
            for (const code of codes) {
              const val = row.values?.[code] ?? 'XX';
              if (val !== 'XX' && val !== '--') {
                latest[code] = row.slotMin;
              }
            }
          }
          return latest;
        };

        const codes = gameList.map((g) => g.code);
        const lastY = computeLastSlotByGame(twY.data?.rows || [], codes);
        const lastT = computeLastSlotByGame(twT.data?.rows || [], codes);
        setLatestTimePerGameYesterday(lastY);
        setLatestTimePerGameToday(lastT);

        // 3) Snapshots (end of day)
        const [ssY, ssT]: [SnapshotResp, SnapshotResp] = await Promise.all([
          getJSON<SnapshotResp>(`/api/v1/results/snapshot?dateStr=${dateYesterday}&time=23:59`),
          getJSON<SnapshotResp>(`/api/v1/results/snapshot?dateStr=${dateToday}&time=23:59`),
        ]);
        setSnapshotYesterday(ssY.data?.values || {});
        setSnapshotToday(ssT.data?.values || {});

        // 4) Monthly
        const [y, m] = dateToday.split('-').map((x) => parseInt(x, 10));
        const monthly = await getJSON<MonthlyResp>(`/api/v1/results/monthly?year=${y}&month=${m}`);
        setMonthlyRows(monthly.data?.rows || []);

        // 5) Updated at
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
        console.error('[ResultsPage] Load error:', e);
        setErr(e instanceof Error ? e.message : 'Failed to load data');
      } finally {
        setLoading(false);
      }
    })();
  }, [dateToday, dateYesterday]);

  /** Derived UI data */
  const superFastRows = useMemo(() => {
    return games.map((g) => {
      const yesVal = snapshotYesterday[g.code] ?? 'XX';
      const todVal = snapshotToday[g.code] ?? 'XX';

      const yesSlot = latestTimePerGameYesterday[g.code] ?? null;
      const todSlot = latestTimePerGameToday[g.code] ?? null;

      const displayTime =
        todSlot != null
          ? `${minutesToHHMM(todSlot)}`
          : yesSlot != null
          ? `${minutesToHHMM(yesSlot)}`
          : g.defaultTime || '--';

      return {
        name: g.name,
        code: g.code,
        time: displayTime,
        yesterday: yesVal,
        today: todVal,
        ySlot: yesSlot,
        tSlot: todSlot,
      };
    });
  }, [games, snapshotYesterday, snapshotToday, latestTimePerGameToday, latestTimePerGameYesterday]);

  // Pretty full date like “September 26, 2025”
  const prettyDateLong = (yyyy_mm_dd: string) => {
    const [Y, M, D] = yyyy_mm_dd.split('-').map((x) => parseInt(x, 10));
    const d = new Date(Date.UTC(Y, M - 1, D, 0, 0, 0));
    return d.toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'Asia/Kolkata' });
  };
  const pageHeadingDate = prettyDateLong(dateToday);

  const MONTHLY_CODES = ['DESAWAR', 'FARIDABAD', 'GHAZIABAD', 'GALI'] as const;

  // helper for header day text
  function formatDayOrdinal(dateStr: string) {
    const [Y, M, D] = dateStr.split('-').map((x) => parseInt(x, 10));
    const d = new Date(Date.UTC(Y, M - 1, D));
    const wk = d.toLocaleDateString('en-IN', { weekday: 'short', timeZone: 'Asia/Kolkata' });
    const ord = (() => {
      const j = D % 10,
        k = D % 100;
      if (k >= 11 && k <= 13) return 'th';
      if (j === 1) return 'st';
      if (j === 2) return 'nd';
      if (j === 3) return 'rd';
      return 'th';
    })();
    return `${wk}. ${D}${ord}`;
  }

  return (
    <>
      <Head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Satta Matka King 2025 Chart And Result Of September 2025</title>
        <meta
          name="description"
          content="Daily Superfast Satta King Result Of September 2025 And Leak Numbers For Gali, Desawar, Ghaziabad And Other 54 Satta. Live Result"
        />
      </Head>

      <main className="min-h-screen bg-[#eeeeee]">
        {/* Upper description */}
        <div className="mx-auto max-w-[980px] px-4">
          <p className="py-5 text-center text-[16px] leading-7 text-[#111] md:text-[18px]">
            Daily Superfast Satta King Result of September 2025 And Leak Numbers for Gali, Desawar,
            Ghaziabad and Faridabad With Complete Old Satta King Chart.
          </p>
        </div>

        {/* Ads Section */}
        <div className="mx-auto max-w-[980px] px-4">
          <div className="ads-bar mb-6 flex h-[96px] items-center justify-center bg-[#52575e] text-[18px] font-semibold text-white">
            Ads Place 2
          </div>
        </div>

        {/* Main Results */}
        <div style={{ background: 'transparent' }} className="mx-auto max-w-[1000px] border border-neutral-200 bg-white">
          <h1 className="page-heading py-6 text-center text-[28px] font-extrabold tracking-tight md:text-[34px]">
            Satta Matka King Live Result Of {pageHeadingDate}
          </h1>

          {/* Updated bar */}
          <div className="updated-bar bg-[#dbeafe] py-3 text-center text-base font-semibold text-neutral-700 md:text-lg">
            {loading ? 'Loading...' : err ? `Error: ${err}` : <>Updated : {updatedAt}</>}
          </div>

          {/* SuperFast Results */}
          <div className="black-bar -mt-px bg-black py-3 text-center text-base font-bold text-white md:text-lg">
            Satta Matka SuperFast Results of {formatDayOrdinal(dateToday)} &amp; {formatDayOrdinal(dateYesterday)}
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-neutral-300 text-base">
              <thead>
                <tr className="bg-[#673de5] text-base text-white md:text-lg">
                  <th className="border border-neutral-300 px-4 py-3 text-left">Game List</th>
                  <th className="border border-neutral-300 px-4 py-3 text-center">{formatDayOrdinal(dateYesterday)}</th>
                  <th className="border border-neutral-300 px-4 py-3 text-center">{formatDayOrdinal(dateToday)}</th>
                </tr>
              </thead>
              <tbody>
                {superFastRows.map((g, i) => (
                  <tr key={g.code} className={i % 2 ? 'bg-[#f2f2f2]' : 'bg-white'}>
                    <td className="border border-neutral-300 px-4 py-4 align-top">
                      <div style={{ fontSize: '20px', fontWeight: 600 }} className="text-lg gname">
                        <Link href={`/record?game=${encodeURIComponent(g.name)}`} title={`${g.name} Record`} prefetch={false}>
                          {g.name}
                        </Link>
                      </div>
                      <div className="mt-0.5 text-sm text-neutral-600">{g.time || '--:--'}</div>
                      <Link
                        href={`/record?game=${encodeURIComponent(g.name)}`}
                        className="mt-0.5 inline-block text-sm font-semibold"
                        style={{ color: '#7c3aed' }}
                        title="Record Chart"
                        prefetch={false}
                      >
                        Record Chart
                      </Link>
                    </td>

                    {/* YESTERDAY CELL */}
                    <td className="border border-neutral-300 text-center md:text-2xl">
                      <div className="text-xl font-extrabold">{g.yesterday}</div>
                    </td>

                    {/* TODAY CELL */}
                    <td className="border border-neutral-300 text-center md:text-2xl">
                      <div className="text-xl font-extrabold">{g.today}</div>
                    </td>
                  </tr>
                ))}

                {!loading && !err && superFastRows.length === 0 && (
                  <tr>
                    <td colSpan={3} className="border border-neutral-300 px-4 py-6 text-center text-neutral-500">
                      No games found. Seed or create games first.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Timewise Results (placeholder) */}
          <div className="black-bar mt-8 bg-black py-3 text-center text-base font-bold text-white md:text-lg">
            Timewise Satta Matka SuperFast Results of {formatDayOrdinal(dateToday)} &amp; {formatDayOrdinal(dateYesterday)}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-neutral-300 text-base">
              <thead>
                <tr className="bg-[#6d28d9] text-base text-white md:text-lg">
                  <th className="border border-neutral-300 px-4 py-3 text-left">Game</th>
                  <th className="border border-neutral-300 px-4 py-3 text-center">{formatDayOrdinal(dateYesterday)}</th>
                  <th className="border border-neutral-300 px-4 py-3 text-center">{formatDayOrdinal(dateToday)}</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border border-neutral-300 py-6 text-center text-neutral-500" colSpan={3}>
                    Timewise table can be expanded to show per-slot values. (Data already fetched above.)
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Monthly Chart */}
          <div className="black-bar mt-8 bg-black py-3 text-center text-base font-bold text-white md:text-lg">
            Monthly Satta Matka King Result Chart ({dateToday.slice(0, 7)}) for Gali, Desawar, Ghaziabad and Faridabad
          </div>

          <div className="mb-8 overflow-x-auto">
            <table className="w-full border-collapse border border-neutral-300 text-base">
              <thead>
                <tr className="bg-[#6d28d9] text-base text-white md:text-lg">
                  <th className="border border-neutral-300 px-4 py-3 text-left">DATE</th>
                  {MONTHLY_CODES.map((code) => (
                    <th key={code} className="border border-neutral-300 px-4 py-3 text-center">
                      {code}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {monthlyRows.length > 0 ? (
                  monthlyRows.map((r, i) => {
                    const d = r.dateStr.split('-')[2]; // "YYYY-MM-DD" -> "DD"
                    return (
                      <tr key={r.dateStr} className={i % 2 ? 'bg-[#f2f2f2]' : 'bg-white'}>
                        <td className="border border-neutral-300 px-4 py-3 font-semibold">{d}</td>
                        {MONTHLY_CODES.map((code) => (
                          <td key={code} className="border border-neutral-300 text-center">
                            {r[code] ?? 'XX'}
                          </td>
                        ))}
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td className="border border-neutral-300 px-4 py-6 text-center text-neutral-500" colSpan={1 + MONTHLY_CODES.length}>
                      {loading ? 'Loading...' : err ? `Error: ${err}` : 'No monthly data.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Sticky Refresh button */}
      <button
        className="fixed bottom-5 right-5 z-50 rounded bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 shadow-lg border border-orange-700"
        onClick={() => location.reload()}
        title="Refresh Page"
        aria-label="Refresh Page"
      >
        Refresh
      </button>

      {/* Mobile-only font tweaks */}
      <style jsx global>{`
        body {
          font-family: BlinkMacSystemFont, -apple-system, "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell, "Fira Sans", "Droid Sans", "Helvetica Neue", Helvetica, Arial, sans-serif;
        }
        @media only screen and (max-width: 640px) {
          .page-heading {
            font-size: 20px !important;
            font-weight: 600 !important;
          }
          .updated-bar,
          .black-bar,
          .ads-bar {
            font-size: 14px !important;
            font-weight: 300 !important;
            padding-top: 8px !important;
            padding-bottom: 8px !important;
          }
          .ads1 {
            margin-bottom: 50% !important;
          }
          table thead th,
          table tbody td {
            font-size: 14px !important;
            font-weight: 500 !important;
          }
          td .text-lg {
            font-size: 15px !important;
            font-weight: 600 !important;
          }
          td .text-sm {
            font-size: 12px !important;
            font-weight: 500 !important;
          }
          td.text-center.text-xl {
            font-size: 18px !important;
            font-weight: 700 !important;
          }
        }
      `}</style>
    </>
  );
}
