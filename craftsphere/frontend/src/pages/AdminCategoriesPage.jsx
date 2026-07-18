/**
 * @fileoverview AdminCategoriesPage allows administrators to view, add, edit, and delete product categories.
 */

import React, { useEffect, useState } from "react";
import api from "../services/api";
import { Plus, Trash2, Edit } from "lucide-react";

/**
 * AdminCategoriesPage Component
 *
 * Provides an interface for managing categories within the admin dashboard.
 * Includes a form for adding/editing and a table for viewing/deleting categories.
 *
 * @returns {JSX.Element} The rendered AdminCategoriesPage component.
 */
const AdminCategoriesPage = () => {
  // State to hold the list of categories
  const [categories, setCategories] = useState([]);

  // State to manage loading state during initial fetch
  const [loading, setLoading] = useState(true);

  // State for the category name input field
  const [name, setName] = useState("");

  // State for the category description input field
  const [description, setDescription] = useState("");

  // State to track which category is currently being edited (null if adding a new one)
  const [editingId, setEditingId] = useState(null);

  /**
   * Fetch categories on component mount.
   */
  useEffect(() => {
    fetchCategories();
  }, []);

  /**
   * Retrieves all categories from the API and updates state.
   */
  const fetchCategories = async () => {
    try {
      const res = await api.get("/categories");
      // If successful, update the categories state
      if (res.data.success) {
        setCategories(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      // Always stop the loading spinner
      setLoading(false);
    }
  };

  /**
   * Handles form submission to either create a new category or update an existing one.
   *
   * @param {React.FormEvent<HTMLFormElement>} e - The form submission event
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Update existing category if editingId is set, otherwise create new
      if (editingId) {
        await api.put(`/admin/categories/${editingId}`, { 
          category_name: name, // Backend expects 'category_name'
          description 
        });
      } else {
        await api.post("/admin/categories", { 
          category_name: name, // Backend expects 'category_name'
          description 
        });
      }

      // Reset form fields
      setName("");
      setDescription("");
      setEditingId(null);

      // Refresh the category list to show updates
      fetchCategories();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to save category");
    }
  };

  /**
   * Deletes a category after user confirmation.
   *
   * @param {number} id - The ID of the category to delete
   */
  const handleDelete = async (id) => {
    // Confirm before deletion to prevent accidental data loss
    if (window.confirm("Are you sure you want to delete this category?")) {
      try {
        await api.delete(`/admin/categories/${id}`);
        // Refresh the list after successful deletion
        fetchCategories();
      } catch (err) {
        alert("Failed to delete category");
      }
    }
  };

  /**
   * Populates the form with existing category data for editing.
   *
   * @param {Object} cat - The category object to edit
   */
  const startEdit = (cat) => {
    setEditingId(cat.id);
    setName(cat.category_name); // Backend returns 'category_name'
    // Ensure description is a string, even if null from the API
    setDescription(cat.description || "");
  };

  /**
   * Cancels the current edit operation and clears the form.
   */
  const cancelEdit = () => {
    setEditingId(null);
    setName("");
    setDescription("");
  };

  // Show a loading spinner if data is still being fetched
  if (loading)
    return (
      <div className="flex justify-center p-12">
        <div className="animate-spin h-8 w-8 border-t-2 border-primary rounded-full"></div>
      </div>
    );

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-3xl font-serif text-text mb-8">Manage Categories</h1>

      {/* Category Add/Edit Form */}
      <div className="bg-background p-6 rounded-lg border border-surface shadow-sm mb-8">
        <h2 className="text-xl font-semibold mb-4">
          {editingId ? "Edit Category" : "Add New Category"}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text mb-1">
              Category Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full p-2 border border-surface rounded-md focus:outline-none focus:border-primary"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-text mb-1">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-2 border border-surface rounded-md focus:outline-none focus:border-primary"
              rows="3"
            ></textarea>
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="bg-primary text-white px-4 py-2 rounded flex items-center gap-2 hover:bg-text transition-colors"
            >
              {/* Toggle icon and text based on edit mode */}
              {editingId ? <Edit size={16} /> : <Plus size={16} />}
              {editingId ? "Update Category" : "Add Category"}
            </button>
            {/* Show cancel button only when in edit mode */}
            {editingId && (
              <button
                type="button"
                onClick={cancelEdit}
                className="bg-surface text-text px-4 py-2 rounded hover:bg-surface/80 transition-colors"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Categories Table */}
      <div className="bg-white rounded-lg shadow-sm border border-surface overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-background border-b border-surface">
            <tr>
              <th className="p-4 font-medium">Name</th>
              <th className="p-4 font-medium">Description</th>
              <th className="p-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface">
            {categories.map((cat) => (
              <tr
                key={cat.id}
                className="hover:bg-background/30 transition-colors"
              >
                <td className="p-4 font-medium text-text">{cat.category_name}</td>
                <td className="p-4 text-sm text-text/70">{cat.description}</td>
                <td className="p-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    {/* Edit button */}
                    <button
                      onClick={() => startEdit(cat)}
                      className="p-1.5 text-secondary hover:bg-secondary/10 rounded transition-colors"
                    >
                      <Edit size={16} />
                    </button>
                    {/* Delete button */}
                    <button
                      onClick={() => handleDelete(cat.id)}
                      className="p-1.5 text-error hover:bg-error/10 rounded transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminCategoriesPage;
