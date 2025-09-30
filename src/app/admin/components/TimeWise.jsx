// app/admin/components/TimeWise.jsx
'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Save, Trash2 } from 'lucide-react';
import { api, ENDPOINTS, todayYMD, ymdToNice } from '../_utils/api';

export default function TimeWise() {
  const [games, setGames] = useState([]);
  const [dateStr, setDateStr] = useState(todayYMD());
  const [twItems, setTwItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // fetch games once
  useEffect(() => {
    (async () => {
      const g = await api(ENDPOINTS.games);
      setGames(g?.data?.games || []);
    })();
  }, []);

  // helper: build defaults if API doesn't send items
  const defaultItems = (gamesList) =>
    (gamesList || []).map(g => ({
      _id: null,
      gameCode: g.code,
      time: g.defaultTime || '',
      value: ''
    }));

  // fetch timewise for selected date
  const fetchTimewise = async (d) => {
    setLoading(true);
    try {
      const tw = await api(ENDPOINTS.timewiseList(d));
      // Prefer backend-provided games (order) if present
      const apiGames = tw?.data?.games || [];
      if (apiGames.length) setGames(apiGames);

      // Use items directly if present; otherwise fall back to defaults
      const items = tw?.data?.items;
      if (Array.isArray(items) && items.length) {
        setTwItems(items);
      } else {
        setTwItems(defaultItems(apiGames.length ? apiGames : games));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTimewise(dateStr); /* eslint-disable-line */ }, [dateStr]);

  const twByCode = useMemo(() => {
    const m = new Map();
    for (const it of twItems) m.set(it.gameCode, it);
    return m;
  }, [twItems]);

  const upsertTimewise = async (body) => {
    // POST returns the saved doc with _id
    const res = await api(ENDPOINTS.timewiseUpsert, { method: 'POST', body: JSON.stringify(body) });
    const saved = res?.data; // {_id, game, dateStr, slotMin, value, ...}

    // Optimistically stamp _id/time/value for this game
    setTwItems(prev => {
      const next = [...prev];
      const idx = next.findIndex(x => x.gameCode === body.gameCode);
      // Use exactly what user sent for time/value, and the _id from server
      const item = {
        _id: saved?._id ?? (idx >= 0 ? next[idx]._id : null),
        gameCode: body.gameCode,
        time: body.time || '',
        value: body.value || ''
      };
      if (idx >= 0) next[idx] = item; else next.push(item);
      return next;
    });

    // Refresh to stay in sync with any other slots/rows
    await fetchTimewise(body.dateStr);
  };

  const deleteTimewise = async (id, code) => {
    if (!id) return; // needs _id
    await api(ENDPOINTS.timewiseDelete(id), { method:'DELETE' });
    // Reset row (no _id so delete becomes disabled again)
    setTwItems(prev => prev.map(it =>
      it.gameCode === code ? { ...it, _id: null, value: '' } : it
    ));
  };

  return (
    <section className="rounded-2xl border border-neutral-200 bg-white p-4 lg:p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold">Time Wise Results</h3>
        <div className="flex items-center gap-2">
          <input
            type="date"
            value={dateStr}
            onChange={(e)=>setDateStr(e.target.value)}
            className="h-9 rounded-md border border-neutral-300 px-2 text-sm"
          />
          <span className="text-sm text-neutral-500">{ymdToNice(dateStr)}</span>
        </div>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="bg-neutral-50">
              <th className="border border-neutral-200 px-3 py-2 text-left">Game</th>
              <th className="border border-neutral-200 px-3 py-2 text-center">Code</th>
              <th className="border border-neutral-200 px-3 py-2 text-center">Time</th>
              <th className="border border-neutral-200 px-3 py-2 text-center">Value</th>
              <th className="border border-neutral-200 px-3 py-2 text-center w-36">Actions</th>
            </tr>
          </thead>
          <tbody>
            {games.map((g, idx) => {
              const it = twByCode.get(g.code) || { _id:null, gameCode:g.code, time:g.defaultTime||'', value:'' };
              return (
                <Row
                  key={`${g._id}-${dateStr}`}
                  zebra={idx%2===1}
                  game={g}
                  item={it}
                  dateStr={dateStr}
                  onSave={async (time, value) => {
                    await upsertTimewise({
                      gameCode: g.code,
                      time: time || g.defaultTime || '',
                      value: value || 'XX',
                      dateStr,
                    });
                  }}
                  onDelete={async () => {
                    if (it?._id) await deleteTimewise(it._id, g.code);
                  }}
                />
              );
            })}
          </tbody>
        </table>
      </div>
      {loading && <div className="text-sm text-neutral-500 mt-3">Loading…</div>}
    </section>
  );
}

function Row({ zebra, game, item, dateStr, onSave, onDelete }) {
  const [time, setTime] = useState(item?.time || game.defaultTime || '');
  const [value, setValue] = useState(item?.value || '');

  useEffect(()=>{
    setTime(item?.time || game.defaultTime || '');
    setValue(item?.value || '');
  }, [item, game._id, dateStr]);

  return (
    <tr className={zebra ? 'bg-neutral-50/40':'bg-white'}>
      <td className="border border-neutral-200 px-3 py-2">{game.name}</td>
      <td className="border border-neutral-200 px-3 py-2 text-center">{game.code}</td>
      <td className="border border-neutral-200 px-3 py-2 text-center">
        <input
          value={time}
          onChange={(e)=>setTime(e.target.value)}
          placeholder="03:40 PM"
          className="h-8 w-36 rounded-md border border-neutral-300 px-2 text-sm"
        />
      </td>
      <td className="border border-neutral-200 px-3 py-2 text-center">
        <input
          value={value}
          onChange={(e)=>setValue(e.target.value)}
          placeholder="XX"
          className="h-8 w-24 rounded-md border border-neutral-300 px-2 text-sm text-center font-semibold"
        />
      </td>
      <td className="border border-neutral-200 px-3 py-2 text-center">
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={()=>onSave(time, value)}
            className="inline-flex items-center gap-1 rounded-md bg-emerald-600 text-white px-2.5 py-1.5 text-xs hover:bg-emerald-700"
          >
            <Save size={14}/> Save
          </button>
          <button
            disabled={!item?._id}
            onClick={onDelete}
            className="inline-flex items-center gap-1 rounded-md bg-rose-600 text-white px-2.5 py-1.5 text-xs hover:bg-rose-700 disabled:opacity-50"
            title={!item?._id ? 'Save at least once to enable delete' : 'Delete this entry'}
          >
            <Trash2 size={14}/> Delete
          </button>
        </div>
      </td>
    </tr>
  );
}
