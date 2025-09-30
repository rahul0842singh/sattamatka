// app/admin/components/GameList.jsx
'use client';

import React, { useEffect, useState } from 'react';
import { Edit2, Save, Trash2, X, Plus } from 'lucide-react';
import { api, ENDPOINTS } from '../_utils/api';

export default function GameList() {
  const [games, setGames] = useState([]);
  const [form, setForm] = useState({ name:'', code:'', defaultTime:'', orderIndex:1 });
  const [editingId, setEditingId] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const load = async () => {
    const g = await api(ENDPOINTS.games);
    setGames(g?.data?.games || []);
  };

  useEffect(() => { load(); }, []);

  const addGame = async () => {
    await api(ENDPOINTS.games, { method:'POST', body: JSON.stringify(form) });
    setForm({ name:'', code:'', defaultTime:'', orderIndex:1 });
    await load();
  };

  // Accept the edited form and the ORIGINAL code (the row's current code before edits)
  const saveGame = async (edited, originalCode) => {
    setBusyId(edited._id);
    try {
      await api(ENDPOINTS.gameUpdate(originalCode), {
        method:'PUT',
        body: JSON.stringify({
          name: edited.name,
          code: (edited.code || '').toUpperCase(),
          defaultTime: edited.defaultTime || '',
          orderIndex: edited.orderIndex ?? 1
        })
      });
      setEditingId(null);
      await load();
    } finally {
      setBusyId(null);
    }
  };

  const deleteGame = async (code, idForBusy) => {
    setBusyId(idForBusy);
    try {
      await api(ENDPOINTS.gameDelete(code), { method:'DELETE' });
      setGames(prev => prev.filter(x => x.code !== code));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="rounded-2xl border border-neutral-200 bg-white p-4 lg:p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold">Game List (CRUD)</h3>
      </div>

      <div className="mt-4 rounded-lg border border-neutral-200 p-3 bg-neutral-50/50">
        <div className="text-sm font-medium mb-2">Add Game</div>
        <div className="grid sm:grid-cols-5 gap-2">
          <input
            placeholder="Name"
            className="h-9 rounded-md border border-neutral-300 px-2 text-sm"
            value={form.name}
            onChange={(e)=>setForm(s=>({...s, name:e.target.value}))}
          />
          <input
            placeholder="Code (UPPERCASE, no spaces)"
            className="h-9 rounded-md border border-neutral-300 px-2 text-sm"
            value={form.code}
            onChange={(e)=>setForm(s=>({...s, code:e.target.value.toUpperCase()}))}
          />
          <input
            placeholder="Default Time (e.g. 03:40 PM)"
            className="h-9 rounded-md border border-neutral-300 px-2 text-sm"
            value={form.defaultTime}
            onChange={(e)=>setForm(s=>({...s, defaultTime:e.target.value}))}
          />
          <input
            type="number"
            placeholder="Order"
            className="h-9 rounded-md border border-neutral-300 px-2 text-sm"
            value={form.orderIndex}
            onChange={(e)=>setForm(s=>({...s, orderIndex: Number(e.target.value||1)}))}
          />
          <button
            onClick={addGame}
            className="inline-flex items-center justify-center gap-2 rounded-md bg-emerald-600 text-white h-9 text-sm hover:bg-emerald-700"
          >
            <Plus size={16}/> Add
          </button>
        </div>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="bg-neutral-50">
              <th className="border border-neutral-200 px-3 py-2 text-left">Name</th>
              <th className="border border-neutral-200 px-3 py-2 text-center">Code</th>
              <th className="border border-neutral-200 px-3 py-2 text-center">Default Time</th>
              <th className="border border-neutral-200 px-3 py-2 text-center">Order</th>
              <th className="border border-neutral-200 px-3 py-2 text-center w-40">Actions</th>
            </tr>
          </thead>
          <tbody>
            {games.map((g, i)=>(
              <GameRow
                key={g._id}
                zebra={i%2===1}
                game={g}
                editing={editingId===g._id}
                busy={busyId===g._id}
                onStartEdit={()=>setEditingId(g._id)}
                onCancel={()=>setEditingId(null)}
                // pass original code for the URL param
                onSave={(edited)=>saveGame(edited, g.code)}
                onDelete={()=>deleteGame(g.code, g._id)}
              />
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function GameRow({ zebra, game, editing, busy, onStartEdit, onCancel, onSave, onDelete }) {
  const [form, setForm] = useState(game);
  useEffect(()=>{ setForm(game); }, [game]);

  return (
    <tr className={zebra ? 'bg-neutral-50/40':'bg-white'}>
      <td className="border border-neutral-200 px-3 py-2">
        {!editing ? game.name : (
          <input className="h-8 w-full rounded-md border border-neutral-300 px-2 text-sm"
                 value={form.name} onChange={(e)=>setForm(s=>({...s, name:e.target.value}))}/>
        )}
      </td>
      <td className="border border-neutral-200 px-3 py-2 text-center">
        {!editing ? game.code : (
          <input className="h-8 w-36 rounded-md border border-neutral-300 px-2 text-sm text-center"
                 value={form.code} onChange={(e)=>setForm(s=>({...s, code:e.target.value.toUpperCase()}))}/>
        )}
      </td>
      <td className="border border-neutral-200 px-3 py-2 text-center">
        {!editing ? (game.defaultTime || '—') : (
          <input className="h-8 w-36 rounded-md border border-neutral-300 px-2 text-sm text-center"
                 value={form.defaultTime || ''} onChange={(e)=>setForm(s=>({...s, defaultTime:e.target.value}))}/>
        )}
      </td>
      <td className="border border-neutral-200 px-3 py-2 text-center">
        {!editing ? (game.orderIndex ?? '—') : (
          <input type="number" className="h-8 w-20 rounded-md border border-neutral-300 px-2 text-sm text-center"
                 value={form.orderIndex ?? 1} onChange={(e)=>setForm(s=>({...s, orderIndex: Number(e.target.value||1)}))}/>
        )}
      </td>
      <td className="border border-neutral-200 px-3 py-2 text-center">
        {!editing ? (
          <div className="flex items-center justify-center gap-2">
            <button onClick={onStartEdit} className="inline-flex items-center gap-1 rounded bg-neutral-800 text-white px-2.5 py-1.5 text-xs">
              <Edit2 size={12}/> Edit
            </button>
            <button disabled={busy} onClick={onDelete}
                    className="inline-flex items-center gap-1 rounded bg-rose-600 text-white px-2.5 py-1.5 text-xs disabled:opacity-50">
              <Trash2 size={12}/> Delete
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-center gap-2">
            <button disabled={busy} onClick={()=>onSave(form)}
                    className="inline-flex items-center gap-1 rounded bg-emerald-600 text-white px-2.5 py-1.5 text-xs disabled:opacity-50">
              <Save size={12}/> Save
            </button>
            <button onClick={onCancel}
                    className="inline-flex items-center gap-1 rounded bg-neutral-200 text-neutral-800 px-2.5 py-1.5 text-xs">
              <X size={12}/> Cancel
            </button>
          </div>
        )}
      </td>
    </tr>
  );
}
