import { useState } from 'react'
import { Search, ShieldCheck, UserRound } from 'lucide-react'
import { useStore } from '../../context/StoreContext'
import { formatDate } from '../../lib/format'

export default function AdminUsers() {
  const { users, reports, user: me, setUserRole } = useStore()
  const [q, setQ] = useState('')
  const term = q.trim().toLowerCase()
  const list = users.filter((u) => !term || u.name.toLowerCase().includes(term) || u.email.includes(term))

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <p className="text-sm text-slate-400">{users.length} accounts · {users.filter((u) => u.role === 'admin').length} admins</p>
        <div className="relative sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or email" className="admin-input pl-9" aria-label="Search users" />
        </div>
      </div>
      <div className="admin-panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-white/[0.06] text-xs uppercase tracking-wider text-slate-500">
              <tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">Role</th><th className="px-4 py-3 text-right">Reports</th><th className="px-4 py-3 text-right">Approved</th><th className="px-4 py-3">Joined</th><th className="px-4 py-3 text-right">Access</th></tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {list.map((u) => {
                const mine = reports.filter((r) => r.userId === u.id)
                return (
                  <tr key={u.id} className="hover:bg-white/[0.02]">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-xs font-bold ${u.role === 'admin' ? 'bg-teal-400/15 text-teal-300' : 'bg-white/5 text-slate-300'}`}>{u.name.split(' ').map((p) => p[0]).slice(0, 2).join('')}</span>
                        <div className="min-w-0"><p className="font-medium text-slate-100">{u.name}{u.id === me.id && <span className="ml-1.5 text-xs text-slate-500">(you)</span>}</p><p className="truncate text-xs text-slate-500">{u.email}</p></div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${u.role === 'admin' ? 'bg-teal-400/15 text-teal-300' : 'bg-white/5 text-slate-300'}`}>
                        {u.role === 'admin' ? <ShieldCheck className="h-3.5 w-3.5" /> : <UserRound className="h-3.5 w-3.5" />}{u.role === 'admin' ? 'Admin' : 'User'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-slate-300">{mine.length}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-slate-300">{mine.filter((r) => r.status === 'approved').length}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-400">{formatDate(u.createdAt)}</td>
                    <td className="px-4 py-3 text-right">
                      {u.id === me.id ? <span className="text-xs text-slate-600">—</span> : (
                        <button onClick={() => setUserRole(u.id, u.role === 'admin' ? 'user' : 'admin')} className="admin-btn border border-white/10 text-slate-300 hover:bg-white/5">
                          {u.role === 'admin' ? 'Make user' : 'Make admin'}
                        </button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
