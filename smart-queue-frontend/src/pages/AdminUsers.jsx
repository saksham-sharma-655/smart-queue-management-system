import React, { useEffect, useState } from "react";
import { userAPI } from "../services/api";
import { formatDateTime, getErrorMessage } from "../utils/helpers";
import Toast from "../components/Toast";

const AdminUsers = () => {
  const [users, setUsers]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState("");
  const [toast, setToast]     = useState(null);

  const fetchUsers = async () => {
    try {
      const res = await userAPI.getAll();
      setUsers(res.data.data || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleDelete = async (id, username) => {
    if (!window.confirm(`Delete user "${username}"? This cannot be undone.`)) return;
    try {
      await userAPI.deleteUser(id);
      setToast({ message: `User "${username}" deleted`, type: "info" });
      fetchUsers();
    } catch (err) {
      setToast({ message: getErrorMessage(err), type: "error" });
    }
  };

  const filtered = users.filter((u) =>
    u.username.toLowerCase().includes(search.toLowerCase()) ||
    u.fullName.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  const getRoleColor = (roles) => {
    if (roles?.includes("ROLE_ADMIN")) return "bg-purple-100 text-purple-700";
    return "bg-blue-100 text-blue-700";
  };

  const getRoleLabel = (roles) => {
    if (roles?.includes("ROLE_ADMIN")) return "Admin";
    return "User";
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manage Users</h1>
          <p className="text-gray-500 mt-1">{users.length} registered user(s)</p>
        </div>
        <button onClick={fetchUsers} className="btn-secondary text-sm">↻ Refresh</button>
      </div>

      {/* Search */}
      <div className="card mb-6">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input-field"
          placeholder="🔍  Search by name, username or email..."
        />
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="card text-center">
          <p className="text-2xl font-bold text-gray-800">{users.length}</p>
          <p className="text-sm text-gray-500">Total Users</p>
        </div>
        <div className="card text-center">
          <p className="text-2xl font-bold text-purple-600">
            {users.filter((u) => u.roles?.includes("ROLE_ADMIN")).length}
          </p>
          <p className="text-sm text-gray-500">Admins</p>
        </div>
        <div className="card text-center">
          <p className="text-2xl font-bold text-blue-600">
            {users.filter((u) => !u.roles?.includes("ROLE_ADMIN")).length}
          </p>
          <p className="text-sm text-gray-500">Regular Users</p>
        </div>
      </div>

      {/* Users table */}
      <div className="card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr className="text-left text-gray-500">
                <th className="py-3 px-4 font-medium">#</th>
                <th className="py-3 px-4 font-medium">User</th>
                <th className="py-3 px-4 font-medium">Email</th>
                <th className="py-3 px-4 font-medium">Phone</th>
                <th className="py-3 px-4 font-medium">Role</th>
                <th className="py-3 px-4 font-medium">Joined</th>
                <th className="py-3 px-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-gray-400">No users found</td>
                </tr>
              ) : (
                filtered.map((u, idx) => (
                  <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                    <td className="py-3 px-4 text-gray-400">{idx + 1}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-xs flex-shrink-0">
                          {u.fullName?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-800">{u.fullName}</p>
                          <p className="text-gray-400 text-xs">@{u.username}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-gray-600">{u.email}</td>
                    <td className="py-3 px-4 text-gray-500">{u.phoneNumber || "—"}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${getRoleColor(u.roles)}`}>
                        {getRoleLabel(u.roles)}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-400 text-xs">{formatDateTime(u.createdAt)}</td>
                    <td className="py-3 px-4">
                      {!u.roles?.includes("ROLE_ADMIN") && (
                        <button
                          onClick={() => handleDelete(u.id, u.username)}
                          className="text-red-500 hover:text-red-700 text-xs font-medium hover:underline"
                        >
                          Delete
                        </button>
                      )}
                      {u.roles?.includes("ROLE_ADMIN") && (
                        <span className="text-gray-300 text-xs">Protected</span>
                      )}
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

export default AdminUsers;
