// app/admin/components/Profile.jsx
'use client';

import React, { useState } from 'react';
import { LogOut } from 'lucide-react';
import { api, ENDPOINTS } from '../_utils/api';

export default function Profile({ me }) {
  const [form, setForm] = useState({
    name: me?.name || '',
    email: me?.email || '',
    currentPassword: '',
    newPassword: ''
  });
  const [busy, setBusy] = useState(false);

  const logout = async () => {
    await api(ENDPOINTS.logout, { method: 'POST' });
    window.location.href = '/login';
  };

// in Profile.jsx
const saveProfile = async () => {
  setBusy(true);
  try {
    const payload = {};
    if (form.name && form.name !== me.name) payload.newName = form.name;
    if (form.email && form.email !== me.email) payload.newEmail = form.email;
    if (form.newPassword) {
      payload.newPassword = form.newPassword;
      payload.currentPassword = form.currentPassword;
    }

    if (!Object.keys(payload).length) {
      alert('Nothing to update.');
      return;
    }

    await api('/api/v1/auth/change-profile', {
      method: 'POST',
      body: JSON.stringify(payload)
    });

    alert('Profile updated.');
    if (payload.newPassword || payload.newEmail) {
      window.location.href = '/login';
    }
  } finally {
    setBusy(false);
  }
};

  return (
    <section className="rounded-2xl border border-neutral-200 bg-white p-4 lg:p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold">Profile</h3>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-neutral-200 p-4 dark:border-neutral-800">
          <div className="text-sm font-semibold mb-3">My Account</div>
          <input
            placeholder="Name"
            className="h-10 w-full rounded-md border border-neutral-300 px-3 text-sm mb-2 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-neutral-700 dark:bg-neutral-900"
            value={form.name}
            onChange={(e)=>setForm(s=>({...s, name:e.target.value}))}
          />
          <input
            placeholder="Email"
            className="h-10 w-full rounded-md border border-neutral-300 px-3 text-sm mb-2 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-neutral-700 dark:bg-neutral-900"
            value={form.email}
            onChange={(e)=>setForm(s=>({...s, email:e.target.value}))}
          />
          <input
            type="password"
            placeholder="Current password (required)"
            className="h-10 w-full rounded-md border border-neutral-300 px-3 text-sm mb-2 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-neutral-700 dark:bg-neutral-900"
            value={form.currentPassword}
            onChange={(e)=>setForm(s=>({...s, currentPassword:e.target.value}))}
          />
          <input
            type="password"
            placeholder="New password (leave blank to keep same)"
            className="h-10 w-full rounded-md border border-neutral-300 px-3 text-sm mb-2 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-neutral-700 dark:bg-neutral-900"
            value={form.newPassword}
            onChange={(e)=>setForm(s=>({...s, newPassword:e.target.value}))}
          />
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              disabled={busy}
              onClick={saveProfile}
              className="inline-flex items-center gap-2 rounded-md bg-emerald-600 text-white px-3 py-2 text-sm hover:bg-emerald-700 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
            >
              Save Changes
            </button>
            <button
              onClick={logout}
              className="inline-flex items-center gap-2 rounded-md bg-rose-600 text-white px-3 py-2 text-sm hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-500/30"
            >
              <LogOut className="h-4 w-4" /> Logout
            </button>
          </div>
        </div>
        <div className="rounded-lg border border-neutral-200 p-4 dark:border-neutral-800">
          <div className="text-sm font-semibold mb-3">Tips</div>
          <ul className="text-sm list-disc list-inside text-neutral-600 dark:text-neutral-400 space-y-1">
            <li>Changing email or password will require you to sign in again.</li>
            <li>Use a strong password with letters, numbers, and symbols.</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
