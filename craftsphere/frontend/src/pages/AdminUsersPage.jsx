import React, { useEffect, useState } from "react";
import api from "../services/api";
import { UserX, Shield, ShieldAlert, Check } from "lucide-react";

/**
 * AdminUsersPage Component
 *
 * This component is only accessible by Admin users.
 * It fetches a list of all registered users on the platform and displays them in a table.
 * Admins can change user roles (Buyer -> Seller) or delete users entirely.
 *
 * @component
 * @returns {JSX.Element} The rendered AdminUsersPage component.
 */
const AdminUsersPage = () => {
  // State to hold the array of user objects from the database
  const [users, setUsers] = useState([]);
  
  // State to show a loading spinner while the initial data is fetched
  const [loading, setLoading] = useState(true);

  /**
   * Effect hook to fetch the complete list of users when the component mounts.
   */
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        // GET request to the admin-protected users endpoint
        const res = await api.get("/admin/users");
        if (res.data.success) {
          // Update the state with the retrieved list of users
          setUsers(res.data.data);
        }
      } catch (err) {
        console.error("Failed to fetch users list", err);
      } finally {
        // Stop the loading spinner
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  /**
   * Updates a user's role (e.g., promoting a 'buyer' to a 'seller').
   * 
   * @async
   * @param {number} userId - The ID of the user to update.
   * @param {string} newRole - The new role to assign ("buyer", "seller", "admin").
   */
  const toggleUserRole = async (userId, newRole) => {
    try {
      // PATCH request to update only the role field
      const res = await api.patch(`/admin/users/${userId}/role`, {
        role: newRole,
      });
      if (res.data.success) {
        // Optimistically update the UI to reflect the new role without reloading the page
        setUsers(
          users.map((u) => (u.id === userId ? { ...u, role: newRole } : u)),
        );
      }
    } catch (err) {
      alert("Failed to update user role");
    }
  };

  /**
   * Deletes a user account permanently from the database.
   * Requires confirmation before proceeding to prevent accidental deletions.
   * 
   * @async
   * @param {number} userId - The ID of the user to delete.
   */
  const deleteUser = async (userId) => {
    // Prompt the admin for confirmation
    if (window.confirm("Are you sure you want to delete this user?")) {
      try {
        // DELETE request to remove the user
        const res = await api.delete(`/admin/users/${userId}`);
        if (res.data.success) {
          // Update the local state to remove the deleted user from the table
          setUsers(users.filter((u) => u.id !== userId));
        }
      } catch (err) {
        alert("Failed to delete user");
      }
    }
  };

  // Render a loading state while fetching the users
  if (loading)
    return (
      <div className="flex justify-center p-12">
        <div className="animate-spin h-8 w-8 border-t-2 border-primary rounded-full"></div>
      </div>
    );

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
              {/* Map through the users array and render a table row for each */}
              {users.map((user) => (
                <tr
                  key={user.id}
                  className="hover:bg-background/30 transition-colors"
                >
                  <td className="p-4 font-medium text-text">{user.full_name}</td>
                  <td className="p-4 text-text/80">{user.email}</td>
                  <td className="p-4 capitalize">
                    {/* Badge color varies depending on the user's role */}
                    <span
                      className={`px-2 py-1 text-xs rounded-full ${
                        user.role === "admin" 
                          ? "bg-error/10 text-error" 
                          : user.role === "seller" 
                            ? "bg-accent/20 text-text font-semibold" 
                            : "bg-success/10 text-success"
                      }`}
                    >
                      {user.role}
                    </span>
                  </td>
                  <td className="p-4 text-sm text-text/70">
                    {/* Format the join date for readability */}
                    {new Date(user.created_at).toLocaleDateString()}
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {/* Dropdown to change the user's role */}
                      <select
                        value={user.role}
                        onChange={(e) =>
                          toggleUserRole(user.id, e.target.value)
                        }
                        className="p-1 text-sm border border-surface rounded focus:outline-none focus:border-primary"
                        disabled={user.role === "admin"} // Prevent demoting other admins to avoid locking out accounts
                      >
                        <option value="buyer">Buyer</option>
                        <option value="seller">Seller</option>
                        <option value="admin">Admin</option>
                      </select>
                      
                      {/* Delete button */}
                      <button
                        onClick={() => deleteUser(user.id)}
                        disabled={user.role === "admin"} // Prevent deleting other admins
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
