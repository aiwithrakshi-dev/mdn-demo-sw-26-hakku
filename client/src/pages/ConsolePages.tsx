/*!
 * Hakku · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, Plus, Search, Send } from 'lucide-react';
import { ConsoleLayout } from '@/components/ConsoleLayout';
import { MatchBadge } from '@/components/HakkuBrand';
import { apiRequest } from '@/lib/api';

/* -------------------------------------------------------------------------- */
/*  1. CONSOLE OVERVIEW (/console)                                             */
/* -------------------------------------------------------------------------- */

export function ConsoleOverviewPage() {
  const [data, setData] = useState<any>(null);
  useEffect(() => {
    apiRequest<any>('/console/overview').then(setData).catch(() => {});
  }, []);

  return (
    <ConsoleLayout title={data?.org?.name ? `${data.org.name} · Overview` : 'Console Overview'}>
      {!data ? (
        <p className="text-sm text-[var(--ink-2)]">Loading workspace overview...</p>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total cases', value: data.kpis.totalCases },
              { label: 'Open cases', value: data.kpis.openCases },
              { label: 'Follow-ups due (7d)', value: data.kpis.dueFollowups },
              { label: 'Approved / Paid', value: `${data.kpis.approvedApps} / ${data.kpis.totalApps}` },
            ].map((kpi) => (
              <div key={kpi.label} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)]">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-3)]">{kpi.label}</p>
                <p className="text-3xl font-bold mt-2 text-[var(--ink)]">{kpi.value}</p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-base">Recent household cases</h2>
              <Link to="/console/cases" className="text-xs font-semibold text-[var(--primary)] hover:underline">
                View all cases →
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs uppercase text-[var(--ink-3)] border-b border-[var(--border)]">
                  <tr>
                    <th className="py-2 pr-4">Case</th>
                    <th className="py-2 pr-4">Applicant</th>
                    <th className="py-2 pr-4">District</th>
                    <th className="py-2 pr-4">Status</th>
                    <th className="py-2">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {(data.recentCases || []).map((c: any) => (
                    <tr key={c.id}>
                      <td className="py-2.5 pr-4 font-mono text-xs">#{c.id}</td>
                      <td className="py-2.5 pr-4 font-semibold">{c.applicant?.displayName || 'Citizen'}</td>
                      <td className="py-2.5 pr-4 text-[var(--ink-2)]">{c.applicant?.district || 'Karnataka'}</td>
                      <td className="py-2.5 pr-4">
                        <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-[var(--paper-2)]">{c.status}</span>
                      </td>
                      <td className="py-2.5">
                        <Link to={`/console/cases/${c.id}`} className="text-xs font-semibold text-[var(--primary)] hover:underline">
                          Open
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </ConsoleLayout>
  );
}

/* -------------------------------------------------------------------------- */
/*  2. CASES LIST (/console/cases)                                             */
/* -------------------------------------------------------------------------- */

export function CasesPage() {
  const [casesList, setCasesList] = useState<any[]>([]);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDistrict, setNewDistrict] = useState('Hassan');
  const [newNotes, setNewNotes] = useState('');

  const load = () => {
    const params = new URLSearchParams();
    if (q.trim()) params.set('q', q.trim());
    if (status) params.set('status', status);
    apiRequest<{ cases: any[] }>(`/console/cases?${params.toString()}`)
      .then((res) => setCasesList(res.cases || []))
      .catch(() => {});
  };

  useEffect(load, [q, status]);

  const createCase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    await apiRequest('/console/cases', {
      method: 'POST',
      body: JSON.stringify({ displayName: newName.trim(), district: newDistrict, notes: newNotes }),
    });
    setNewName('');
    setNewNotes('');
    setShowNew(false);
    load();
  };

  return (
    <ConsoleLayout title="Household Cases">
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 flex-1">
            <div className="relative flex-1 min-w-[220px] max-w-sm">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-[var(--ink-3)]" />
              <input
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search applicant or district..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] text-sm"
              />
            </div>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="px-3 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] text-sm"
            >
              <option value="">All statuses</option>
              <option value="open">Open</option>
              <option value="in_progress">In progress</option>
              <option value="submitted">Submitted</option>
              <option value="closed">Closed</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => setShowNew((s) => !s)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--primary)] text-white text-sm font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" /> New case
          </button>
        </div>

        {showNew && (
          <form onSubmit={createCase} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
            <div>
              <label className="text-xs font-semibold text-[var(--ink-2)]">Applicant name</label>
              <input
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Savitha Devi"
                className="w-full mt-1 px-3 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--paper)] text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[var(--ink-2)]">District</label>
              <input
                value={newDistrict}
                onChange={(e) => setNewDistrict(e.target.value)}
                className="w-full mt-1 px-3 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--paper)] text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[var(--ink-2)]">Field notes</label>
              <input
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
                placeholder="Documents needed..."
                className="w-full mt-1 px-3 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--paper)] text-sm"
              />
            </div>
            <button type="submit" className="py-2 px-4 rounded-lg bg-[var(--likely)] text-white text-sm font-semibold cursor-pointer">
              Save case
            </button>
          </form>
        )}

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs uppercase text-[var(--ink-3)] border-b border-[var(--border)] bg-[var(--paper-2)]">
              <tr>
                <th className="py-3 px-4">ID</th>
                <th className="py-3 px-4">Applicant</th>
                <th className="py-3 px-4">District</th>
                <th className="py-3 px-4">Agent</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {casesList.map((c) => (
                <tr key={c.id} className="hover:bg-[var(--paper-2)]/60">
                  <td className="py-3 px-4 font-mono text-xs">#{c.id}</td>
                  <td className="py-3 px-4 font-semibold">{c.applicant?.displayName || 'Citizen'}</td>
                  <td className="py-3 px-4 text-[var(--ink-2)]">{c.applicant?.district}</td>
                  <td className="py-3 px-4 text-[var(--ink-2)]">{c.agentName}</td>
                  <td className="py-3 px-4">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[var(--paper-2)]">{c.status}</span>
                  </td>
                  <td className="py-3 px-4">
                    <Link to={`/console/cases/${c.id}`} className="text-xs font-semibold text-[var(--primary)] hover:underline">
                      Open case →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </ConsoleLayout>
  );
}

/* -------------------------------------------------------------------------- */
/*  3. CASE DETAIL (/console/cases/:id)                                        */
/* -------------------------------------------------------------------------- */

export function CaseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    if (!id) return;
    apiRequest<any>(`/console/cases/${id}`)
      .then(setData)
      .catch((e) => setError(e?.message || 'Case not found.'));
  };

  useEffect(load, [id]);

  const updateStatus = async (status: string) => {
    await apiRequest(`/console/cases/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) });
    load();
  };

  return (
    <ConsoleLayout title={data?.applicant?.displayName ? `Case #${id} · ${data.applicant.displayName}` : `Case #${id}`}>
      {error ? (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 text-sm">{error}</div>
      ) : !data ? (
        <p className="text-sm text-[var(--ink-2)]">Loading case...</p>
      ) : (
        <div className="space-y-6">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold">{data.applicant?.displayName}</h2>
              <p className="text-xs text-[var(--ink-2)]">
                District: {data.applicant?.district} · Language: {data.applicant?.language}
              </p>
              {data.caseRecord?.notes && <p className="text-sm mt-2 text-[var(--ink-2)]">{data.caseRecord.notes}</p>}
            </div>
            <select
              value={data.caseRecord.status}
              onChange={(e) => updateStatus(e.target.value)}
              className="px-3.5 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--paper)] text-sm font-semibold"
            >
              <option value="open">Open</option>
              <option value="in_progress">In progress</option>
              <option value="submitted">Submitted</option>
              <option value="closed">Closed</option>
            </select>
          </div>

          <section className="space-y-3">
            <h3 className="font-bold text-base">Top matched schemes</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {(data.matches || []).slice(0, 6).map((m: any) => (
                <div key={m.scheme.slug} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <MatchBadge status={m.match.status} />
                    <span className="text-xs font-mono text-[var(--ink-3)]">{m.scheme.level}</span>
                  </div>
                  <p className="font-bold text-sm">{m.scheme.names.en}</p>
                  <p className="text-xs text-[var(--likely)] font-semibold">{m.scheme.valueModel.displayLabel.en}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </ConsoleLayout>
  );
}

/* -------------------------------------------------------------------------- */
/*  4. APPLICATIONS & FOLLOWUPS                                                */
/* -------------------------------------------------------------------------- */

export function ApplicationsPage() {
  const [apps, setApps] = useState<any[]>([]);
  const load = () => {
    apiRequest<{ applications: any[] }>('/console/applications')
      .then((res) => setApps(res.applications || []))
      .catch(() => {});
  };
  useEffect(load, []);

  const updateStage = async (id: number, status: string) => {
    await apiRequest(`/console/applications/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) });
    load();
  };

  return (
    <ConsoleLayout title="Application Tracker">
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs uppercase text-[var(--ink-3)] border-b border-[var(--border)] bg-[var(--paper-2)]">
            <tr>
              <th className="py-3 px-4">Applicant</th>
              <th className="py-3 px-4">Scheme</th>
              <th className="py-3 px-4">Ack #</th>
              <th className="py-3 px-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {apps.map((a) => (
              <tr key={a.id}>
                <td className="py-3 px-4 font-semibold">{a.applicant?.displayName || 'Citizen'}</td>
                <td className="py-3 px-4">{a.scheme?.names?.en || `Scheme #${a.schemeId}`}</td>
                <td className="py-3 px-4 font-mono text-xs">{a.ackNumber || '—'}</td>
                <td className="py-3 px-4">
                  <select
                    value={a.status}
                    onChange={(e) => updateStage(a.id, e.target.value)}
                    className="px-2.5 py-1 rounded-lg border border-[var(--border-strong)] bg-[var(--paper)] text-xs font-semibold"
                  >
                    <option value="preparing">Preparing</option>
                    <option value="submitted">Submitted</option>
                    <option value="under_review">Under review</option>
                    <option value="approved">Approved</option>
                    <option value="benefit_received">Benefit received</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ConsoleLayout>
  );
}

export function FollowupsPage() {
  const [items, setItems] = useState<any[]>([]);
  const load = () => {
    apiRequest<{ followups: any[] }>('/console/followups')
      .then((res) => setItems(res.followups || []))
      .catch(() => {});
  };
  useEffect(load, []);

  const toggle = async (id: number, done: boolean) => {
    await apiRequest(`/console/followups/${id}`, { method: 'PATCH', body: JSON.stringify({ done }) });
    load();
  };

  return (
    <ConsoleLayout title="Follow-ups & Reminders">
      <div className="space-y-3">
        {items.map((f) => (
          <div key={f.id} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 flex items-center justify-between gap-4">
            <div>
              <p className={`font-semibold text-sm ${f.done ? 'line-through text-[var(--ink-3)]' : ''}`}>{f.title}</p>
              <p className="text-xs text-[var(--ink-2)]">
                {f.applicant?.displayName || 'Citizen'} · Due {String(f.dueAt).slice(0, 10)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => toggle(f.id, !f.done)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                f.done ? 'bg-[var(--paper-2)] text-[var(--ink-2)]' : 'bg-[var(--likely)] text-white'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{f.done ? 'Completed' : 'Mark done'}</span>
            </button>
          </div>
        ))}
      </div>
    </ConsoleLayout>
  );
}

/* -------------------------------------------------------------------------- */
/*  5. WHATSAPP SIMULATOR (/console/simulator)                                 */
/* -------------------------------------------------------------------------- */

export function SimulatorPage() {
  const [convs, setConvs] = useState<any[]>([]);
  const [activeId, setActiveId] = useState<number | undefined>(undefined);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);

  const load = () => {
    apiRequest<{ conversations: any[] }>('/simulator/conversations')
      .then((res) => {
        setConvs(res.conversations || []);
        if (!activeId && res.conversations?.[0]) setActiveId(res.conversations[0].id);
      })
      .catch(() => {});
  };
  useEffect(load, []);

  const activeConv = convs.find((c) => c.id === activeId);

  const sendMsg = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    setSending(true);
    try {
      const res = await apiRequest<{ conversationId: number }>('/simulator/message', {
        method: 'POST',
        body: JSON.stringify({ conversationId: activeId, text: input.trim(), language: 'en' }),
      });
      setActiveId(res.conversationId);
      setInput('');
      load();
    } finally {
      setSending(false);
    }
  };

  return (
    <ConsoleLayout title="WhatsApp Simulator">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-sm">Threads</h2>
            <button
              type="button"
              onClick={() => setActiveId(undefined)}
              className="text-xs font-semibold text-[var(--primary)] cursor-pointer"
            >
              + New chat
            </button>
          </div>
          <div className="space-y-1.5">
            {convs.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setActiveId(c.id)}
                className={`w-full text-left px-3 py-2.5 rounded-xl text-xs border cursor-pointer ${
                  c.id === activeId
                    ? 'border-[var(--primary)] bg-[var(--primary-soft)]'
                    : 'border-[var(--border)] bg-[var(--paper)]'
                }`}
              >
                <p className="font-bold text-[var(--ink)]">{c.phoneLabel}</p>
                <p className="text-[var(--ink-2)] truncate">Status: {c.status}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-8 rounded-2xl border border-[var(--border)] bg-[var(--surface)] flex flex-col h-[520px]">
          <div className="px-4 py-3 border-b border-[var(--border)] bg-[var(--paper-2)] flex items-center justify-between">
            <span className="text-sm font-bold">{activeConv ? activeConv.phoneLabel : 'New simulated citizen chat'}</span>
            <span className="text-xs text-[var(--ink-3)]">Type answers, SKIP, or STOP</span>
          </div>

          <div className="flex-1 p-4 space-y-3 overflow-y-auto bg-[var(--paper)]">
            {(activeConv?.messages || []).map((m: any) => (
              <div key={m.id} className={`flex ${m.direction === 'in' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm whitespace-pre-line ${
                    m.direction === 'in'
                      ? 'bg-[var(--primary)] text-white'
                      : 'bg-[var(--surface)] border border-[var(--border)] text-[var(--ink)]'
                  }`}
                >
                  {m.body}
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={sendMsg} className="p-3 border-t border-[var(--border)] flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Reply as citizen (e.g. START, female, 35, yes, SKIP, or STOP)..."
              className="flex-1 px-3.5 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--paper)] text-sm"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--likely)] text-white text-sm font-semibold cursor-pointer"
            >
              <Send className="w-4 h-4" /> Send
            </button>
          </form>
        </div>
      </div>
    </ConsoleLayout>
  );
}

/* -------------------------------------------------------------------------- */
/*  6. REPORTS & ACTIVITY LOG                                                  */
/* -------------------------------------------------------------------------- */

export function ReportsPage() {
  const [data, setData] = useState<any>(null);
  useEffect(() => {
    apiRequest<any>('/console/reports').then(setData).catch(() => {});
  }, []);

  return (
    <ConsoleLayout title="Privacy-Preserving Reports">
      {!data ? (
        <p className="text-sm text-[var(--ink-2)]">Loading reports...</p>
      ) : (
        <div className="space-y-6">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--paper-2)] p-4 text-sm text-[var(--ink-2)]">
            {data.privacyNote}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3">
              <h2 className="font-bold">Cases by District</h2>
              <ul className="divide-y divide-[var(--border)] text-sm">
                {(data.byDistrict || []).map((row: any) => (
                  <li key={row.label} className="py-2 flex justify-between">
                    <span>{row.label}</span>
                    <span className="font-mono font-semibold">{row.count}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3">
              <h2 className="font-bold">Cases by Status</h2>
              <ul className="divide-y divide-[var(--border)] text-sm">
                {(data.byStatus || []).map((row: any) => (
                  <li key={row.label} className="py-2 flex justify-between">
                    <span className="capitalize">{row.label}</span>
                    <span className="font-mono font-semibold">{row.count}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </ConsoleLayout>
  );
}

export function ActivityPage() {
  const [items, setItems] = useState<any[]>([]);
  useEffect(() => {
    apiRequest<{ activity: any[] }>('/console/activity')
      .then((res) => setItems(res.activity || []))
      .catch(() => {});
  }, []);

  return (
    <ConsoleLayout title="Activity & Audit Log">
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs uppercase text-[var(--ink-3)] border-b border-[var(--border)] bg-[var(--paper-2)]">
            <tr>
              <th className="py-3 px-4">Time</th>
              <th className="py-3 px-4">Action</th>
              <th className="py-3 px-4">Target</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {items.map((a) => (
              <tr key={a.id}>
                <td className="py-2.5 px-4 font-mono text-xs text-[var(--ink-3)]">{String(a.createdAt).slice(0, 19).replace('T', ' ')}</td>
                <td className="py-2.5 px-4 font-semibold">{a.action}</td>
                <td className="py-2.5 px-4 text-[var(--ink-2)]">
                  {a.targetType} {a.targetId ? `#${a.targetId}` : ''}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ConsoleLayout>
  );
}
