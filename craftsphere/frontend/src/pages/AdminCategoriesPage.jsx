import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { Plus, Trash2, Edit } from 'lucide-react';

const AdminCategoriesPage = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await api.get('/categories');
      if (res.data.success) {
        setCategories(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/admin/categories/${editingId}`, { name, description });
      } else {
        await api.post('/admin/categories', { name, description });
      }
      setName('');
      setDescription('');
      setEditingId(null);
      fetchCategories();
    } catch (err) {
      alert('Failed to save category');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this category?')) {
      try {
        await api.delete(`/admin/categories/${id}`);
        fetchCategories();
      } catch (err) {
        alert('Failed to delete category');
      }
    }
  };

  const startEdit = (cat) => {
    setEditingId(cat.id);
    setName(cat.name);
    setDescription(cat.description || '');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setName('');
    setDescription('');
  };

  if (loading) return <div className="flex justify-center p-12"><div className="animate-spin h-8 w-8 border-t-2 border-primary rounded-full"></div></div>;

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-3xl font-serif text-text mb-8">Manage Categories</h1>
      
      <div className="bg-background p-6 rounded-lg border border-surface shadow-sm mb-8">
        <h2 className="text-xl font-semibold mb-4">{editingId ? 'Edit Category' : 'Add New Category'}</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text mb-1">Category Name</label>
            <input 
              type="text" 
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full p-2 border border-surface rounded-md focus:outline-none focus:border-primary"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-text mb-1">Description</label>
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
              {editingId ? <Edit size={16} /> : <Plus size={16} />}
              {editingId ? 'Update Category' : 'Add Category'}
            </button>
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
            {categories.map(cat => (
              <tr key={cat.id} className="hover:bg-background/30 transition-colors">
                <td className="p-4 font-medium text-text">{cat.name}</td>
                <td className="p-4 text-sm text-text/70">{cat.description}</td>
                <td className="p-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button 
                      onClick={() => startEdit(cat)}
                      className="p-1.5 text-secondary hover:bg-secondary/10 rounded transition-colors"
                    >
                      <Edit size={16} />
                    </button>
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
