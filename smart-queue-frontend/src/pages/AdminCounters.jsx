import React, { useEffect, useState } from "react";
import { counterAPI } from "../services/api";
import { getErrorMessage } from "../utils/helpers";
import Toast from "../components/Toast";

const emptyForm = { name: "", description: "", status: "ACTIVE" };

const AdminCounters = () => {
  const [counters, setCounters]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [form, setForm]           = useState(emptyForm);
  const [editId, setEditId]       = useState(null);
  const [showForm, setShowForm]   = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast]         = useState(null);

  const fetchCounters = async () => {
    try {
      const res = await counterAPI.getAll();
      setCounters(res.data.data || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchCounters(); }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const openCreate = () => {
    setForm(emptyForm);
    setEditId(null);
    setShowForm(true);
  };

  const openEdit = (c) => {
    setForm({ name: c.name, description: c.description || "", status: c.status });
    setEditId(c.id);
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editId) {
        await counterAPI.update(editId, form);
        setToast({ message: "Counter updated successfully", type: "success" });
      } else {
        await counterAPI.create(form);
        setToast({ message: "Counter created successfully", type: "success" });
      }
      setShowForm(false);
      setForm(emptyForm);
      setEditId(null);
      fetchCounters();
    } catch (err) {
      setToast({ message: getErrorMessage(err), type: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete counter "${name}"? This cannot be undone.`)) return;
    try {
      await counterAPI.delete(id);
      setToast({ message: "Counter deleted", type: "info" });
      fetchCounters();
    } catch (err) {
      setToast({ message: getErrorMessage(err), type: "error" });
    }
  };

  const handleToggleStatus = async (c) => {
    try {
      await counterAPI.update(c.id, {
        name: c.name,
        description: c.description,
        status: c.status === "ACTIVE" ? "INACTIVE" : "ACTIVE",
      });
      setToast({ message: `Counter ${c.status === "ACTIVE" ? "deactivated" : "activated"}`, type: "success" });
      fetchCounters();
    } catch (err) {
      setToast({ message: getErrorMessage(err), type: "error" });
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manage Counters</h1>
          <p className="text-gray-500 mt-1">{counters.length} counter(s) total</p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          + New Counter
        </button>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-gray-800">
                {editId ? "Edit Counter" : "Create Counter"}
              </h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Counter Name *</label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="e.g. Counter A"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <input
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="e.g. General enquiries"
                />
              </div>
              {editId && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  <select name="status" value={form.status} onChange={handleChange} className="input-field">
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="INACTIVE">INACTIVE</option>
                  </select>
                </div>
              )}
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={submitting} className="btn-primary flex-1">
                  {submitting ? "Saving..." : editId ? "Update" : "Create"}
                </button>
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary flex-1">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Counter list */}
      {counters.length === 0 ? (
        <div className="card text-center py-16">
          <p className="text-5xl mb-3">🏢</p>
          <p className="text-gray-500 mb-4">No counters yet. Create your first one!</p>
          <button onClick={openCreate} className="btn-primary">Create Counter</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {counters.map((c) => (
            <div key={c.id} className="card hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-bold text-gray-800 text-lg">{c.name}</h3>
                  <p className="text-gray-400 text-sm mt-0.5">{c.description || "No description"}</p>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                  c.status === "ACTIVE"
                    ? "bg-green-100 text-green-700"
                    : "bg-gray-100 text-gray-500"
                }`}>
                  {c.status}
                </span>
              </div>

              <div className="flex gap-6 text-sm text-gray-500 mb-4 border-t border-gray-50 pt-3">
                <span>⏳ <strong className="text-gray-700">{c.waitingCount}</strong> waiting</span>
                {c.currentToken
                  ? <span>📢 Serving <strong className="text-blue-600">#{c.currentToken}</strong></span>
                  : <span className="text-gray-300">No active token</span>
                }
              </div>

              <div className="flex gap-2">
                <button onClick={() => openEdit(c)} className="btn-secondary text-xs py-1.5 px-3 flex-1">
                  ✏️ Edit
                </button>
                <button
                  onClick={() => handleToggleStatus(c)}
                  className={`text-xs py-1.5 px-3 rounded-lg font-semibold flex-1 transition-colors ${
                    c.status === "ACTIVE"
                      ? "bg-yellow-50 text-yellow-700 hover:bg-yellow-100"
                      : "bg-green-50 text-green-700 hover:bg-green-100"
                  }`}
                >
                  {c.status === "ACTIVE" ? "⏸ Deactivate" : "▶ Activate"}
                </button>
                <button
                  onClick={() => handleDelete(c.id, c.name)}
                  className="btn-danger text-xs py-1.5 px-3"
                >
                  🗑
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminCounters;
