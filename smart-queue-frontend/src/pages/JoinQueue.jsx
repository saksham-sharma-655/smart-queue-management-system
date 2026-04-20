import React, { useEffect, useState } from "react";
import { counterAPI, queueAPI } from "../services/api";
import { getErrorMessage } from "../utils/helpers";
import Toast from "../components/Toast";

const JoinQueue = () => {
  const [counters, setCounters]   = useState([]);
  const [selected, setSelected]   = useState(null);
  const [notes, setNotes]         = useState("");
  const [loading, setLoading]     = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast]         = useState(null);
  const [issued, setIssued]       = useState(null);

  useEffect(() => {
    counterAPI.getActive()
      .then((r) => setCounters(r.data.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleJoin = async () => {
    if (!selected) return;
    setSubmitting(true);
    try {
      const res = await queueAPI.joinQueue({ counterId: selected.id, notes });
      setIssued(res.data.data);
      setToast({ message: `Token ${res.data.data.tokenCode} issued!`, type: "success" });
    } catch (err) {
      setToast({ message: getErrorMessage(err), type: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Join a Queue</h1>
        <p className="text-gray-500 mt-1">Select a counter to get your token</p>
      </div>

      {/* Issued token result */}
      {issued && (
        <div className="card border-2 border-emerald-400 bg-emerald-50 mb-6 text-center">
          <div className="text-5xl mb-3">🎉</div>
          <p className="text-gray-600 text-sm mb-1">Your token number</p>
          <p className="text-5xl font-extrabold text-blue-600 mb-2">{issued.tokenCode}</p>
          <p className="text-gray-600 text-sm">Counter: <span className="font-semibold">{issued.counterName}</span></p>
          {issued.peopleAhead !== null && (
            <p className="text-gray-500 text-sm mt-1">
              {issued.peopleAhead === 0 ? "🎯 You're next!" : `${issued.peopleAhead} people ahead of you`}
            </p>
          )}
          <button onClick={() => setIssued(null)} className="btn-secondary mt-4 text-sm">
            Join Another Queue
          </button>
        </div>
      )}

      {!issued && (
        <>
          {counters.length === 0 ? (
            <div className="card text-center py-12">
              <p className="text-4xl mb-3">🏢</p>
              <p className="text-gray-500">No active counters available right now</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                {counters.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setSelected(c)}
                    className={`text-left p-5 rounded-2xl border-2 transition-all duration-200 ${
                      selected?.id === c.id
                        ? "border-blue-500 bg-blue-50 shadow-md"
                        : "border-gray-200 bg-white hover:border-blue-300 hover:shadow-sm"
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-bold text-gray-800 text-lg">{c.name}</p>
                        <p className="text-gray-400 text-sm mt-1">{c.description || "General service"}</p>
                      </div>
                      {selected?.id === c.id && (
                        <span className="text-blue-500 text-xl">✓</span>
                      )}
                    </div>
                    <div className="mt-3 flex gap-4 text-sm">
                      <span className="text-gray-500">
                        <span className="font-bold text-gray-700">{c.waitingCount}</span> waiting
                      </span>
                      {c.currentToken && (
                        <span className="text-gray-500">
                          Now serving: <span className="font-bold text-blue-600">#{c.currentToken}</span>
                        </span>
                      )}
                    </div>
                  </button>
                ))}
              </div>

              {selected && (
                <div className="card">
                  <h3 className="font-semibold text-gray-800 mb-3">
                    Joining: <span className="text-blue-600">{selected.name}</span>
                  </h3>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Notes <span className="text-gray-400 font-normal">(optional)</span>
                    </label>
                    <input
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="input-field"
                      placeholder="Any specific request..."
                    />
                  </div>
                  <button
                    onClick={handleJoin}
                    disabled={submitting}
                    className="btn-primary w-full"
                  >
                    {submitting ? "Getting your token..." : "Get Token 🎫"}
                  </button>
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
};

export default JoinQueue;
