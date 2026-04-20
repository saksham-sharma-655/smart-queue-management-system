import React, { useEffect, useState } from "react";
import { counterAPI, queueAPI } from "../services/api";
import { getStatusBadge, formatDateTime, getErrorMessage } from "../utils/helpers";
import Toast from "../components/Toast";

const AdminQueue = () => {
  const [counters, setCounters]       = useState([]);
  const [selectedCounter, setSelected] = useState(null);
  const [queue, setQueue]             = useState([]);
  const [loadingQ, setLoadingQ]       = useState(false);
  const [toast, setToast]             = useState(null);
  const [callingNext, setCallingNext] = useState(false);

  useEffect(() => {
    counterAPI.getAll()
      .then((r) => {
        const cs = r.data.data || [];
        setCounters(cs);
        if (cs.length > 0) selectCounter(cs[0]);
      })
      .catch(console.error);
  }, []);

  const selectCounter = async (counter) => {
    setSelected(counter);
    setLoadingQ(true);
    try {
      const res = await queueAPI.getQueueByCounter(counter.id);
      setQueue(res.data.data || []);
    } catch (e) { console.error(e); }
    finally { setLoadingQ(false); }
  };

  const refreshQueue = async () => {
    if (!selectedCounter) return;
    setLoadingQ(true);
    try {
      const res = await queueAPI.getQueueByCounter(selectedCounter.id);
      setQueue(res.data.data || []);
    } catch (e) { console.error(e); }
    finally { setLoadingQ(false); }
  };

  const handleCallNext = async () => {
    if (!selectedCounter) return;
    setCallingNext(true);
    try {
      const res = await queueAPI.callNext(selectedCounter.id);
      setToast({ message: `Called token ${res.data.data.tokenCode}`, type: "success" });
      refreshQueue();
    } catch (err) {
      setToast({ message: getErrorMessage(err), type: "error" });
    } finally {
      setCallingNext(false);
    }
  };

  const handleStatusUpdate = async (tokenId, status) => {
    try {
      await queueAPI.updateStatus(tokenId, status);
      setToast({ message: `Status updated to ${status}`, type: "success" });
      refreshQueue();
    } catch (err) {
      setToast({ message: getErrorMessage(err), type: "error" });
    }
  };

  const waiting   = queue.filter((t) => t.status === "WAITING");
  const called    = queue.filter((t) => t.status === "CALLED" || t.status === "SERVING");
  const done      = queue.filter((t) => ["COMPLETED", "SKIPPED", "CANCELLED"].includes(t.status));

  const nextActions = (token) => {
    switch (token.status) {
      case "WAITING":  return [{ label: "📢 Call",    status: "CALLED",    cls: "bg-blue-50 text-blue-700 hover:bg-blue-100" }];
      case "CALLED":   return [
        { label: "▶ Serving",   status: "SERVING",   cls: "bg-purple-50 text-purple-700 hover:bg-purple-100" },
        { label: "⏭ Skip",      status: "SKIPPED",   cls: "bg-red-50 text-red-600 hover:bg-red-100" },
      ];
      case "SERVING":  return [
        { label: "✅ Complete",  status: "COMPLETED", cls: "bg-green-50 text-green-700 hover:bg-green-100" },
        { label: "⏭ Skip",      status: "SKIPPED",   cls: "bg-red-50 text-red-600 hover:bg-red-100" },
      ];
      default: return [];
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Queue Manager</h1>
          <p className="text-gray-500 mt-1">Manage tokens in real time</p>
        </div>
        <button onClick={refreshQueue} className="btn-secondary text-sm">↻ Refresh</button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Counter selector sidebar */}
        <div className="lg:col-span-1">
          <div className="card">
            <h2 className="font-bold text-gray-800 mb-3 text-sm uppercase tracking-wider text-gray-500">Counters</h2>
            <div className="space-y-2">
              {counters.map((c) => (
                <button
                  key={c.id}
                  onClick={() => selectCounter(c)}
                  className={`w-full text-left p-3 rounded-xl transition-colors ${
                    selectedCounter?.id === c.id
                      ? "bg-blue-600 text-white"
                      : "hover:bg-gray-50 text-gray-700"
                  }`}
                >
                  <p className="font-semibold text-sm">{c.name}</p>
                  <p className={`text-xs mt-0.5 ${selectedCounter?.id === c.id ? "text-blue-200" : "text-gray-400"}`}>
                    {c.waitingCount} waiting · {c.status}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Queue board */}
        <div className="lg:col-span-3 space-y-4">
          {selectedCounter && (
            <>
              {/* Counter header + call next */}
              <div className="card flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-gray-800">{selectedCounter.name}</h2>
                  <p className="text-sm text-gray-400">
                    {waiting.length} waiting · {called.length} being served
                  </p>
                </div>
                <button
                  onClick={handleCallNext}
                  disabled={callingNext || waiting.length === 0}
                  className="btn-primary"
                >
                  {callingNext ? "Calling..." : "📢 Call Next"}
                </button>
              </div>

              {loadingQ ? (
                <div className="flex justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
              ) : (
                <>
                  {/* Currently called/serving */}
                  {called.length > 0 && (
                    <div className="card border-l-4 border-purple-400">
                      <h3 className="font-bold text-gray-700 mb-3 text-sm uppercase tracking-wider">Now Serving</h3>
                      <div className="space-y-2">
                        {called.map((t) => (
                          <div key={t.id} className="flex items-center justify-between p-3 bg-purple-50 rounded-xl">
                            <div className="flex items-center gap-3">
                              <span className="text-2xl font-extrabold text-purple-600">{t.tokenCode}</span>
                              <div>
                                <p className="text-sm font-semibold text-gray-700">{t.userFullName}</p>
                                <span className={getStatusBadge(t.status)}>{t.status}</span>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              {nextActions(t).map((a) => (
                                <button key={a.status}
                                  onClick={() => handleStatusUpdate(t.id, a.status)}
                                  className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors ${a.cls}`}>
                                  {a.label}
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Waiting queue */}
                  <div className="card">
                    <h3 className="font-bold text-gray-700 mb-3 text-sm uppercase tracking-wider">
                      Waiting Queue <span className="text-blue-600">({waiting.length})</span>
                    </h3>
                    {waiting.length === 0 ? (
                      <p className="text-gray-400 text-sm text-center py-6">Queue is empty</p>
                    ) : (
                      <div className="space-y-2">
                        {waiting.map((t, idx) => (
                          <div key={t.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 border border-gray-100">
                            <div className="flex items-center gap-3">
                              <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                                idx === 0 ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600"
                              }`}>{idx + 1}</span>
                              <span className="font-bold text-gray-800">{t.tokenCode}</span>
                              <div>
                                <p className="text-sm text-gray-600">{t.userFullName}</p>
                                {t.notes && <p className="text-xs text-gray-400 italic">"{t.notes}"</p>}
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-gray-400">{formatDateTime(t.issuedAt)}</span>
                              {nextActions(t).map((a) => (
                                <button key={a.status}
                                  onClick={() => handleStatusUpdate(t.id, a.status)}
                                  className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors ${a.cls}`}>
                                  {a.label}
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Completed today */}
                  {done.length > 0 && (
                    <div className="card">
                      <h3 className="font-bold text-gray-700 mb-3 text-sm uppercase tracking-wider text-gray-400">
                        Completed Today ({done.length})
                      </h3>
                      <div className="space-y-1">
                        {done.slice(0, 5).map((t) => (
                          <div key={t.id} className="flex items-center justify-between py-2 px-3 rounded-lg text-sm text-gray-500">
                            <div className="flex items-center gap-3">
                              <span className="font-semibold text-gray-600">{t.tokenCode}</span>
                              <span>{t.userFullName}</span>
                            </div>
                            <span className={getStatusBadge(t.status)}>{t.status}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </>
          )}

          {!selectedCounter && (
            <div className="card text-center py-16">
              <p className="text-4xl mb-3">📋</p>
              <p className="text-gray-400">Select a counter to manage its queue</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminQueue;
