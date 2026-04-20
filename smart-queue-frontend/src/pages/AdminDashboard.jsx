import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { counterAPI, userAPI, queueAPI } from "../services/api";
import StatCard from "../components/StatCard";
import { getStatusBadge, formatDateTime } from "../utils/helpers";

const AdminDashboard = () => {
  const [counters, setCounters] = useState([]);
  const [users, setUsers]       = useState([]);
  const [recentTokens, setRecent] = useState([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [cRes, uRes] = await Promise.all([
          counterAPI.getAll(),
          userAPI.getAll(),
        ]);
        const cs = cRes.data.data || [];
        setCounters(cs);
        setUsers(uRes.data.data || []);

        // Load today's queue for first active counter
        const firstActive = cs.find((c) => c.status === "ACTIVE");
        if (firstActive) {
          const qRes = await queueAPI.getQueueByCounter(firstActive.id);
          setRecent((qRes.data.data || []).slice(0, 8));
        }
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const activeCounters  = counters.filter((c) => c.status === "ACTIVE").length;
  const totalWaiting    = counters.reduce((s, c) => s + (c.waitingCount || 0), 0);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-500 mt-1">System overview</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total Counters"   value={counters.length}  icon="🏢" color="blue" />
        <StatCard label="Active Counters"  value={activeCounters}   icon="✅" color="green" />
        <StatCard label="People Waiting"   value={totalWaiting}     icon="⏳" color="yellow" />
        <StatCard label="Registered Users" value={users.length}     icon="👥" color="purple" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Counter overview */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-800">Counter Status</h2>
            <Link to="/admin/counters" className="text-blue-600 text-sm hover:underline">Manage</Link>
          </div>
          {counters.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-400 text-sm mb-3">No counters yet</p>
              <Link to="/admin/counters" className="btn-primary text-sm">Create Counter</Link>
            </div>
          ) : (
            <div className="space-y-3">
              {counters.map((c) => (
                <div key={c.id} className="flex items-center justify-between p-3 rounded-xl border border-gray-100 hover:border-blue-200 transition-colors">
                  <div>
                    <p className="font-semibold text-gray-800">{c.name}</p>
                    <p className="text-xs text-gray-400">
                      {c.waitingCount} waiting
                      {c.currentToken ? ` · Now serving #${c.currentToken}` : ""}
                    </p>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    c.status === "ACTIVE" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"
                  }`}>
                    {c.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick actions */}
        <div className="card">
          <h2 className="font-bold text-gray-800 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { to: "/admin/counters",  icon: "🏢", label: "Manage Counters" },
              { to: "/admin/queue",     icon: "📋", label: "Queue Manager" },
              { to: "/admin/users",     icon: "👥", label: "Manage Users" },
              { to: "/admin/queue",     icon: "📢", label: "Call Next Token" },
            ].map((a) => (
              <Link key={a.to + a.label} to={a.to}
                className="flex flex-col items-center justify-center p-4 bg-gray-50 hover:bg-blue-50 rounded-xl border border-gray-100 hover:border-blue-200 transition-all text-center gap-2">
                <span className="text-2xl">{a.icon}</span>
                <span className="text-xs font-medium text-gray-700">{a.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Recent tokens */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-gray-800">Recent Queue Activity</h2>
          <Link to="/admin/queue" className="text-blue-600 text-sm hover:underline">Full Queue</Link>
        </div>
        {recentTokens.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-6">No queue activity today</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b border-gray-100">
                  <th className="pb-3 font-medium">Token</th>
                  <th className="pb-3 font-medium">User</th>
                  <th className="pb-3 font-medium">Counter</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium">Issued</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {recentTokens.map((t) => (
                  <tr key={t.id} className="hover:bg-gray-50">
                    <td className="py-3 font-bold text-blue-600">{t.tokenCode}</td>
                    <td className="py-3 text-gray-700">{t.userFullName}</td>
                    <td className="py-3 text-gray-500">{t.counterName}</td>
                    <td className="py-3"><span className={getStatusBadge(t.status)}>{t.status}</span></td>
                    <td className="py-3 text-gray-400">{formatDateTime(t.issuedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
