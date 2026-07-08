import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { UserX, Shield, ShieldAlert, Check } from 'lucide-react';

const AdminUsersPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await api.get('/admin/users');
        if (res.data.success) {
          setUsers(res.data.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const toggleUserRole = async (userId, newRole) => {
    try {
      const res = await api.patch(`/admin/users/${userId}/role`, { role: newRole });
      if (res.data.success) {
        setUsers(users.map(u => u.id === userId ? { ...u, role: newRole } : u));
      }
    } catch (err) {
      alert('Failed to update user role');
    }
  };

  const deleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        const res = await api.delete(`/admin/users/${userId}`);
        if (res.data.success) {
          setUsers(users.filter(u => u.id !== userId));
        }
      } catch (err) {
        alert('Failed to delete user');
      }
    }
  };

  if (loading) return <div className="flex justify-center p-12"><div className="animate-spin h-8 w-8 border-t-2 border-primary rounded-full"></div></div>;

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <h1 className="text-3xl font-serif text-text mb-8">Manage Users</h1>
      
      <div className="bg-white rounded-lg shadow-sm border border-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-background border-b border-surface">
              <tr>
                <th className="p-4 font-medium">Name</th>
                <th className="p-4 font-medium">Email</th>
                <th className="p-4 font-medium">Role</th>
                <th className="p-4 font-medium">Joined</th>
                <th className="p-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface">
              {users.map(user => (
                <tr key={user.id} className="hover:bg-background/30 transition-colors">
                  <td className="p-4 font-medium text-text">{user.name}</td>
                  <td className="p-4 text-text/80">{user.email}</td>
                  <td className="p-4 capitalize">
                    <span className={`px-2 py-1 text-xs rounded-full ${user.role === 'admin' ? 'bg-error/10 text-error' : user.role === 'seller' ? 'bg-accent/20 text-text font-semibold' : 'bg-success/10 text-success'}`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="p-4 text-sm text-text/70">{new Date(user.created_at).toLocaleDateString()}</td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <select 
                        value={user.role}
                        onChange={(e) => toggleUserRole(user.id, e.target.value)}
                        className="p-1 text-sm border border-surface rounded focus:outline-none focus:border-primary"
                        disabled={user.role === 'admin'} // Prevent demoting other admins from this simple view
                      >
                        <option value="buyer">Buyer</option>
                        <option value="seller">Seller</option>
                        <option value="admin">Admin</option>
                      </select>
                      <button 
                        onClick={() => deleteUser(user.id)}
                        disabled={user.role === 'admin'}
                        className="p-1.5 text-error hover:bg-error/10 rounded transition-colors disabled:opacity-50"
                        title="Delete User"
                      >
                        <UserX size={16} />
                      </button>
                    </div>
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

export default AdminUsersPage;
