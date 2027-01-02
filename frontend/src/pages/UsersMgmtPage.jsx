import React, { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import {
  Users,
  ShieldCheck,
  RefreshCw,
  Search,
  CheckCircle2,
  Clock,
  Trash2,
  UserCheck,
  Ban,
} from 'lucide-react';

export const UsersMgmtPage = () => {
  const [users, setUsers] = useState([]);
  const [summary, setSummary] = useState({ total: 0, otp_verified_count: 0, active_count: 0 });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getUsers();
      setUsers(res.users || []);
      setSummary({
        total: res.total ?? (res.users?.length || 0),
        otp_verified_count: res.otp_verified_count ?? 0,
        active_count: res.active_count ?? 0,
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleRoleChange = async (userId, newRole) => {
    try {
      const res = await api.updateUser(userId, { role: newRole });
      if (res?.user) {
        setUsers((prev) => prev.map((u) => (u.id === userId ? res.user : u)));
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const handleToggleStatus = async (u) => {
    const nextStatus = u.status === 'Suspended' ? 'Active' : 'Suspended';
    try {
      const res = await api.updateUser(u.id, { status: nextStatus });
      if (res?.user) {
        setUsers((prev) => prev.map((item) => (item.id === u.id ? res.user : item)));
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDelete = async (u) => {
    if (!window.confirm(`Remove user ${u.name} (${u.username})?`)) return;
    try {
      await api.deleteUser(u.id);
      setUsers((prev) => prev.filter((item) => item.id !== u.id));
    } catch (err) {
      alert(err.message);
    }
  };

  const filteredUsers = users.filter((u) => {
    if (roleFilter !== 'All' && u.role !== roleFilter) return false;
    const q = searchTerm.toLowerCase();
    if (!q) return true;
    return (
      u.name?.toLowerCase().includes(q) ||
      u.username?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      u.department?.toLowerCase().includes(q) ||
      u.id?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 rounded-lg bg-gov-100 text-gov-800">
              <Users className="w-4 h-4" />
            </span>
            <span className="text-xs font-mono font-bold text-gov-800 uppercase tracking-wider">
              RBAC ACCESS CONTROL & LIVE LOGIN REGISTRY
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            System Users & Role-Based Permissions
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Live registry of seeded officers, Cloudflare Email-OTP verified signups, and recent login activity
          </p>
        </div>

        <button
          type="button"
          onClick={loadUsers}
          disabled={loading}
          className="px-4 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold flex items-center gap-1.5 shadow-xs"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Users</span>
        </button>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase block">Total Registered Users</span>
          <span className="text-2xl font-black font-mono text-slate-900 mt-1 block">{summary.total}</span>
        </div>
        <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200 shadow-xs">
          <span className="text-[10px] font-bold text-blue-700 uppercase block">Cloudflare OTP Signups</span>
          <span className="text-2xl font-black font-mono text-blue-900 mt-1 block">{summary.otp_verified_count}</span>
        </div>
        <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 shadow-xs">
          <span className="text-[10px] font-bold text-emerald-700 uppercase block">Active Accounts</span>
          <span className="text-2xl font-black font-mono text-emerald-800 mt-1 block">{summary.active_count}</span>
        </div>
        <div className="p-4 rounded-2xl bg-slate-900 text-white shadow-xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase block">Users With Logins</span>
          <span className="text-2xl font-black font-mono text-amber-400 mt-1 block">
            {users.filter((u) => (u.login_count || 0) > 0).length}
          </span>
        </div>
      </div>

      {/* Search & Role Filter */}
      <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="relative flex-1 min-w-[220px]">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by name, username, email, or department..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-gov-600"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
        </div>

        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="p-2 rounded-xl border border-slate-200 bg-slate-50 font-semibold text-slate-700"
        >
          <option value="All">All Roles</option>
          <option value="Admin">Admin</option>
          <option value="Government Authority">Government Authority</option>
          <option value="Citizen">Citizen</option>
        </select>
      </div>

      {/* Live Users Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden text-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 font-bold bg-slate-50 uppercase tracking-wider text-[10px]">
                <th className="py-3 px-4">User ID</th>
                <th className="py-3 px-4">Full Name</th>
                <th className="py-3 px-4">Username</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Assigned Department</th>
                <th className="py-3 px-4">Email & Verification</th>
                <th className="py-3 px-4">Login Activity</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="9" className="py-8 text-center text-slate-400">
                    {loading ? 'Loading registered users...' : 'No matching users found.'}
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-slate-900 whitespace-nowrap">{u.id}</td>
                    <td className="py-3 px-4 font-bold text-slate-900">{u.name}</td>
                    <td className="py-3 px-4 font-mono text-slate-700">{u.username}</td>
                    <td className="py-3 px-4">
                      <select
                        value={u.role}
                        onChange={(e) => handleRoleChange(u.id, e.target.value)}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold border cursor-pointer focus:outline-none ${
                          u.role === 'Admin'
                            ? 'bg-purple-100 text-purple-800 border-purple-200'
                            : u.role === 'Government Authority'
                            ? 'bg-blue-100 text-blue-800 border-blue-200'
                            : 'bg-emerald-100 text-emerald-800 border-emerald-200'
                        }`}
                      >
                        <option value="Admin">Admin</option>
                        <option value="Government Authority">Government Authority</option>
                        <option value="Citizen">Citizen</option>
                      </select>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{u.department || '—'}</td>
                    <td className="py-3 px-4">
                      <div className="font-mono text-slate-600">{u.email}</div>
                      <div className="flex items-center gap-1.5 mt-1">
                        {u.email_verified && (
                          <span className="inline-flex items-center gap-0.5 text-[10px] px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                            <CheckCircle2 className="w-2.5 h-2.5" />
                            <span>Email Verified</span>
                          </span>
                        )}
                        {u.cloudflare_verified && (
                          <span className="inline-flex items-center gap-0.5 text-[10px] px-1.5 py-0.5 rounded bg-orange-50 text-orange-700 border border-orange-200 font-semibold">
                            <ShieldCheck className="w-2.5 h-2.5" />
                            <span>Cloudflare OTP</span>
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1 text-slate-700 font-mono text-[11px]">
                        <Clock className="w-3 h-3 text-slate-400" />
                        <span>{u.last_login_at || 'Never signed in'}</span>
                      </div>
                      <span className="text-[10px] text-slate-500">
                        {u.login_count || 0} login{(u.login_count || 0) === 1 ? '' : 's'}
                        {u.created_at ? ` • Joined ${u.created_at.split(' ')[0]}` : ''}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`font-bold text-[11px] px-2.5 py-0.5 rounded-full whitespace-nowrap ${
                          u.status === 'Suspended'
                            ? 'bg-red-50 text-red-700 border border-red-200'
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        }`}
                      >
                        {u.status === 'Suspended' ? '● Suspended' : '● Active'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(u)}
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                          title={u.status === 'Suspended' ? 'Activate Account' : 'Suspend Account'}
                        >
                          {u.status === 'Suspended' ? (
                            <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Ban className="w-3.5 h-3.5 text-amber-600" />
                          )}
                        </button>
                        {u.id !== 'USR-ADM-01' && (
                          <button
                            type="button"
                            onClick={() => handleDelete(u)}
                            className="p-1.5 rounded-lg hover:bg-red-50 text-red-500 transition-colors"
                            title="Remove User"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
