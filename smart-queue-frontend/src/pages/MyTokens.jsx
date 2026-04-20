import React, { useEffect, useState } from "react";
import { queueAPI } from "../services/api";
import { getStatusBadge, formatDateTime, getErrorMessage } from "../utils/helpers";
import Toast from "../components/Toast";

const MyTokens = () => {
  const [tokens, setTokens]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast]     = useState(null);
  const [filter, setFilter]   = useState("ALL");

  const fetchTokens = async () => {
    try {
      const res = await queueAPI.getMyTokens();
      setTokens(res.data.data || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchTokens(); }, []);

  const handleCancel = async (id) => {
    if (!window.confirm("Cancel this token?")) return;
    try {
      await queueAPI.cancelToken(id);
      setToast({ message: "Token cancelled", type: "info" });
      fetchTokens();
    } catch (err) {
      setToast({ message: getErrorMessage(err), type: "error" });
    }
  };

  const canCancel = (status) => ["WAITING", "CALLED"].includes(status);

  const filtered = filter === "ALL" ? tokens : tokens.filter((t) => t.status === filter);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Tokens</h1>
          <p className="text-gray-500 mt-1">Your queue history</p>
        </div>
        <button onClick={fetchTokens} className="btn-secondary text-sm">↻ Refresh</button>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {["ALL", "WAITING", "CALLED", "SERVING", "COMPLETED", "CANCELLED"].map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors ${
              filter === s ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-4xl mb-3">🎫</p>
          <p className="text-gray-500">No tokens found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((t) => (
            <div key={t.id} className="card flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="text-center bg-blue-50 rounded-xl px-4 py-3 min-w-[70px]">
                  <p className="text-xl font-extrabold text-blue-600">{t.tokenCode}</p>
                </div>
                <div>
                  <p className="font-semibold text-gray-800">{t.counterName}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{formatDateTime(t.issuedAt)}</p>
                  {t.peopleAhead !== null && t.status === "WAITING" && (
                    <p className="text-xs text-blue-500 mt-0.5 font-medium">
                      {t.peopleAhead === 0 ? "🎯 You're next!" : `${t.peopleAhead} ahead`}
                    </p>
                  )}
                  {t.notes && <p className="text-xs text-gray-400 mt-0.5 italic">"{t.notes}"</p>}
                </div>
              </div>
              <div className="flex items-center gap-3 flex-shrink-0">
                <span className={getStatusBadge(t.status)}>{t.status}</span>
                {canCancel(t.status) && (
                  <button
                    onClick={() => handleCancel(t.id)}
                    className="text-red-500 hover:text-red-700 text-xs font-medium hover:underline"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyTokens;
