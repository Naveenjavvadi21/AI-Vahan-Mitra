import React from 'react';
import { Users, ShieldCheck, UserCheck, Plus } from 'lucide-react';

export const UsersMgmtPage = () => {
  const users = [
    {
      id: "USR-01",
      name: "J Naveen Kumar",
      username: "admin",
      role: "Admin",
      department: "Smart City Mission Command Center",
      email: "admin@vahanamitra.gov.in",
      status: "Active"
    },
    {
      id: "USR-02",
      name: "Er. Priya Sharma",
      username: "government",
      role: "Government Authority",
      department: "PWD Central Road Division",
      email: "priya.sharma@pwd.gov.in",
      status: "Active"
    },
    {
      id: "USR-03",
      name: "Rahul Verma",
      username: "citizen",
      role: "Citizen",
      department: "Citizen Grievance Cell",
      email: "rahul.verma@example.com",
      status: "Active"
    },
    {
      id: "USR-04",
      name: "Er. Ramesh Kulkarni",
      username: "ramesh_nhai",
      role: "Government Authority",
      department: "NHAI Highway Safety Cell",
      email: "ramesh.k@nhai.gov.in",
      status: "Active"
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="p-1.5 rounded-lg bg-gov-100 text-gov-800">
            <Users className="w-4 h-4" />
          </span>
          <span className="text-xs font-mono font-bold text-gov-800 uppercase tracking-wider">
            RBAC ACCESS CONTROL
          </span>
        </div>
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
          System Users & Role-Based Permissions
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Manage system officers, assign executive jurisdictions, and configure user access privileges
        </p>
      </div>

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
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-slate-900">{u.id}</td>
                  <td className="py-3 px-4 font-bold text-slate-900">{u.name}</td>
                  <td className="py-3 px-4 font-mono text-slate-700">{u.username}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      u.role === 'Admin' ? 'bg-purple-100 text-purple-800' :
                      u.role === 'Government Authority' ? 'bg-blue-100 text-blue-800' :
                      'bg-emerald-100 text-emerald-800'
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-600">{u.department}</td>
                  <td className="py-3 px-4 text-slate-500 font-mono">{u.email}</td>
                  <td className="py-3 px-4">
                    <span className="text-emerald-700 font-bold text-[11px] bg-emerald-50 px-2 py-0.5 rounded-full">
                      ● Active
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
