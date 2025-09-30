// app/admin/components/DayWise.jsx
'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { api, ENDPOINTS, pad2, monthName } from '../_utils/api';
import { Edit2, Save, X, Trash2 } from 'lucide-react';

export default function DayWise() {
  const d = new Date();
  const [dwYear, setDwYear] = useState(d.getFullYear());
  const [dwMonth, setDwMonth] = useState(d.getMonth() + 1);
  const [rows, setRows] = useState([]);   // [{ dateStr, CODE1: 'val', CODE2: 'val', ...}]
  const [games, setGames] = useState([]); // full game docs (ordered by backend)
  const [loading, setLoading] = useState(true);

  // load games once
  useEffect(() => {
    (async () => {
      const g = await api(ENDPOINTS.games);
      setGames(g?.data?.games || []);
    })();
  }, []);

  // load monthly whenever month/year changes
  const loadMonthly = async (y, m) => {
    setLoading(true);
    try {
      const resp = await api(ENDPOINTS.monthly(y, m));
      const { data } = resp || {};
      if (data?.rows) setRows(data.rows);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadMonthly(dwYear, dwMonth); }, [dwYear, dwMonth]);

  const gamesByCode = useMemo(() => {
    const m = new Map();
    for (const g of games) m.set(g.code, g);
    return m;
  }, [games]);

  const findGameByCode = (code) => gamesByCode.get(code);

  const upsertDaywiseCell = async (dateStrFull, code, newVal) => {
    const defaultTime = findGameByCode(code)?.defaultTime || '12:00 AM';
    await api(ENDPOINTS.timewiseUpsert, {
      method: 'POST',
      body: JSON.stringify({
        gameCode: code,
        time: defaultTime,
        value: newVal || 'XX',
        dateStr: dateStrFull,
      }),
    });
    await loadMonthly(dwYear, dwMonth);
  };

  const deleteDaywiseCell = async (dateStrFull, code) => {
    try {
      const tw = await api(ENDPOINTS.timewiseList(dateStrFull));
      const items = tw?.data?.items || [];
      const hit = items.find((it) => it.gameCode === code && it._id);
      if (hit?._id) {
        await api(ENDPOINTS.timewiseDelete(hit._id), { method: 'DELETE' });
      } else {
        const defaultTime = findGameByCode(code)?.defaultTime || '12:00 AM';
        await api(ENDPOINTS.timewiseUpsert, {
          method: 'POST',
          body: JSON.stringify({
            gameCode: code,
            time: defaultTime,
            value: 'XX',
            dateStr: dateStrFull,
          }),
        });
      }
    } finally {
      await loadMonthly(dwYear, dwMonth);
    }
  };

  return (
    <section className="rounded-2xl border border-neutral-200 bg-white p-4 lg:p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h3 className="text-base font-semibold">Day Wise — All Games</h3>
        <div className="flex items-center gap-2">
          <input
            type="month"
            value={`${dwYear}-${pad2(dwMonth)}`}
            onChange={(e) => {
              const [y, m] = e.target.value.split('-').map(Number);
              setDwYear(y);
              setDwMonth(m);
            }}
            className="h-9 rounded-md border border-neutral-300 px-2 text-sm dark:border-neutral-700 dark:bg-neutral-800"
          />
          <span className="text-sm text-neutral-500 dark:text-neutral-400">
            {monthName(dwMonth)} {dwYear}
          </span>
        </div>
      </div>

      <div className="mt-4 overflow-x-auto rounded-lg border border-neutral-200 dark:border-neutral-800">
        <table className="w-[1000px] lg:w-full text-sm border-collapse">
          <thead>
            <tr className="bg-neutral-50 dark:bg-neutral-800/60">
              <th className="border border-neutral-200 px-3 py-2 text-center sticky left-0 z-10 bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-800/60">DATE</th>
              {games.map((g) => (
                <th key={g.code} className="border border-neutral-200 px-3 py-2 text-center dark:border-neutral-800">
                  {g.code}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => {
              const dateStrFull = r.dateStr;   // e.g. "2025-09-07"
              const dayLabel = dateStrFull.slice(-2);
              return (
                <tr key={dateStrFull} className={i % 2 ? 'bg-neutral-50/60 dark:bg-neutral-900/40' : 'bg-white dark:bg-neutral-900'}>
                  <td className="border border-neutral-200 px-3 py-2 text-center font-semibold sticky left-0 z-10 bg-inherit dark:border-neutral-800">
                    {dayLabel}
                  </td>
                  {games.map((g) => {
                    const value = r[g.code] ?? '';
                    return (
                      <Cell
                        key={`${dateStrFull}-${g.code}`}
                        value={value}
                        onSave={async (newVal) => upsertDaywiseCell(dateStrFull, g.code, newVal)}
                        onDelete={async () => deleteDaywiseCell(dateStrFull, g.code)}
                      />
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {loading && <div className="text-sm text-neutral-500 dark:text-neutral-400 mt-3">Loading…</div>}

      <p className="mt-3 text-xs text-neutral-500 dark:text-neutral-400">
        Editing a cell writes via <code>/results/timewise</code> using the game’s <em>defaultTime</em> (or <em>12:00 AM</em> fallback).
        Delete tries to remove the latest entry for that date/game; if no document id is found, it clears by writing <code>XX</code>.
      </p>
    </section>
  );
}

function Cell({ value, onSave, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(value || '');

  useEffect(() => { setVal(value || ''); }, [value]);

  return (
    <td className="border border-neutral-200 px-2 py-1 text-center dark:border-neutral-800">
      {!editing ? (
        <div className="inline-flex items-center gap-2">
          <span className="font-semibold">{value || '—'}</span>
          <button
            onClick={() => setEditing(true)}
            className="inline-flex items-center gap-1 rounded border border-neutral-300 px-2 py-0.5 text-xs hover:bg-neutral-50 focus:outline-none focus:ring-2 focus:ring-rose-500/20 dark:border-neutral-700 dark:hover:bg-neutral-800"
            title="Edit"
          >
            <Edit2 size={12} /> Edit
          </button>
          <button
            onClick={onDelete}
            className="inline-flex items-center gap-1 rounded bg-rose-600 text-white px-2 py-0.5 text-xs hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-500/20"
            title="Delete latest value for this day"
          >
            <Trash2 size={12} /> Delete
          </button>
        </div>
      ) : (
        <div className="flex items-center justify-center gap-1">
          <input
            value={val}
            onChange={(e) => setVal(e.target.value)}
            className="h-8 w-16 rounded-md border border-neutral-300 px-2 text-sm text-center dark:border-neutral-700 dark:bg-neutral-900"
            placeholder="XX"
          />
          <button
            onClick={async () => { await onSave(val || 'XX'); setEditing(false); }}
            className="inline-flex items-center gap-1 rounded bg-emerald-600 text-white px-2 py-1 text-xs hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
            title="Save"
          >
            <Save size={12} /> Save
          </button>
          <button
            onClick={() => { setVal(value || ''); setEditing(false); }}
            className="inline-flex items-center gap-1 rounded bg-neutral-200 text-neutral-800 px-2 py-1 text-xs hover:bg-neutral-300 dark:bg-neutral-800 dark:text-neutral-200 dark:hover:bg-neutral-700"
            title="Cancel"
          >
            <X size={12} /> Cancel
          </button>
        </div>
      )}
    </td>
  );
}
