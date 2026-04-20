import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { queueAPI, counterAPI } from "../services/api";
import StatCard from "../components/StatCard";
import { getStatusBadge, formatDateTime } from "../utils/helpers";

const UserDashboard = () => {
  const { user } = useAuth();
  const [activeTokens, setActiveTokens] = useState([]);
  const [recentTokens, setRecentTokens] = useState([]);
  const [counters, setCounters]         = useState([]);
  const [loading, setLoading]           = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [activeRes, allRes, counterRes] = await Promise.all([
          queueAPI.getMyActive(),
          queueAPI.getMyTokens(),
          counterAPI.getActive(),
        ]);
        setActiveTokens(activeRes.data.data || []);
        setRecentTokens((allRes.data.data || []).slice(0, 5));
        setCounters(counterRes.data.data || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Welcome */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome back, <span className="text-blue-600">{user?.fullName?.split(" ")[0]}</span> 👋
        </h1>
        <p className="text-gray-500 mt-1">Here's your queue overview</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <StatCard label="Active Tokens"   value={activeTokens.length} icon="🎫" color="blue" />
        <StatCard label="Total Visits"    value={recentTokens.length} icon="📋" color="green" />
        <StatCard label="Open Counters"   value={counters.length}     icon="🏢" color="purple" />
      </div>

      {/* Active tokens */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-800">Active Tokens</h2>
            <Link to="/queue/my-tokens" className="text-blue-600 text-sm hover:underline">View all</Link>
          </div>
          {activeTokens.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-4xl mb-2">🎫</p>
              <p className="text-gray-500 text-sm">No active tokens</p>
              <Link to="/queue/join" className="btn-primary inline-block mt-3 text-sm">
                Join a Queue
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {activeTokens.map((t) => (
                <div key={t.id} className="flex items-center justify-between p-3 bg-blue-50 rounded-xl">
                  <div>
                    <p className="font-bold text-blue-700 text-lg">{t.tokenCode}</p>
                    <p className="text-sm text-gray-600">{t.counterName}</p>
                    {t.peopleAhead !== null && (
                      <p className="text-xs text-gray-400 mt-0.5">
                        {t.peopleAhead === 0 ? "You're next!" : `${t.peopleAhead} ahead`}
                      </p>
                    )}
                  </div>
                  <span className={getStatusBadge(t.status)}>{t.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Available counters */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-800">Available Counters</h2>
            <Link to="/queue/join" className="text-blue-600 text-sm hover:underline">Join queue</Link>
          </div>
          {counters.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-8">No active counters right now</p>
          ) : (
            <div className="space-y-3">
              {counters.map((c) => (
                <div key={c.id} className="flex items-center justify-between p-3 border border-gray-100 rounded-xl hover:border-blue-200 transition-colors">
                  <div>
                    <p className="font-semibold text-gray-800">{c.name}</p>
                    <p className="text-xs text-gray-400">{c.description || "General service"}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-gray-700">{c.waitingCount}</p>
                    <p className="text-xs text-gray-400">waiting</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent tokens table */}
      <div className="card">
        <h2 className="font-bold text-gray-800 mb-4">Recent Activity</h2>
        {recentTokens.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-6">No activity yet</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b border-gray-100">
                  <th className="pb-3 font-medium">Token</th>
                  <th className="pb-3 font-medium">Counter</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium">Issued At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {recentTokens.map((t) => (
                  <tr key={t.id} className="hover:bg-gray-50">
                    <td className="py-3 font-bold text-blue-600">{t.tokenCode}</td>
                    <td className="py-3 text-gray-600">{t.counterName}</td>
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

export default UserDashboard;
