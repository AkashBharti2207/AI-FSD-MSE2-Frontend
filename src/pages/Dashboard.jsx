import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { toast } from 'react-toastify';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const Dashboard = () => {
  const { user } = useAuth();
  const [grievances, setGrievances] = useState([]);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Academic');
  const [status, setStatus] = useState('Pending');

  const config = { headers: { Authorization: `Bearer ${user?.token}` } };

  const fetchAll = async () => {
    try {
      const res = await axios.get(`${API_URL}/grievances`, config);
      setGrievances(res.data);
    } catch { toast.error('Failed to fetch'); }
  };

  useEffect(() => { fetchAll(); }, []);

  const handleSearch = async () => {
    if (!search.trim()) { fetchAll(); return; }
    try {
      const res = await axios.get(`${API_URL}/grievances/search?title=${search}`, config);
      setGrievances(res.data);
    } catch { toast.error('Search failed'); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await axios.put(`${API_URL}/grievances/${editId}`, { title, description, category, status }, config);
        toast.success('Updated!');
      } else {
        await axios.post(`${API_URL}/grievances`, { title, description, category }, config);
        toast.success('Submitted!');
      }
      resetForm();
      fetchAll();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleEdit = (g) => {
    setTitle(g.title); setDescription(g.description); setCategory(g.category); setStatus(g.status);
    setEditId(g._id); setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this grievance?')) return;
    try {
      await axios.delete(`${API_URL}/grievances/${id}`, config);
      toast.success('Deleted!');
      fetchAll();
    } catch { toast.error('Delete failed'); }
  };

  const resetForm = () => {
    setTitle(''); setDescription(''); setCategory('Academic'); setStatus('Pending');
    setEditId(null); setShowForm(false);
  };

  return (
    <div className="container">
      <h2 style={{ marginBottom: '20px' }}>Dashboard</h2>

      {/* Search + New */}
      <div className="top-bar">
        <input placeholder="Search by title..." value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSearch()} />
        <button className="btn btn-blue" onClick={handleSearch}>Search</button>
        {search && <button className="btn btn-gray" onClick={() => { setSearch(''); fetchAll(); }}>Clear</button>}
        <button className="btn btn-green" onClick={() => { resetForm(); setShowForm(!showForm); }}>
          {showForm ? 'Cancel' : '+ New Grievance'}
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="form-box">
          <h3>{editId ? 'Edit Grievance' : 'New Grievance'}</h3>
          <form onSubmit={handleSubmit}>
            <input placeholder="Title" value={title} onChange={e => setTitle(e.target.value)} required />
            <textarea placeholder="Description" value={description} onChange={e => setDescription(e.target.value)} required />
            <select value={category} onChange={e => setCategory(e.target.value)}>
              <option>Academic</option>
              <option>Hostel</option>
              <option>Transport</option>
              <option>Other</option>
            </select>
            {editId && (
              <select value={status} onChange={e => setStatus(e.target.value)}>
                <option>Pending</option>
                <option>Resolved</option>
              </select>
            )}
            <div className="form-actions">
              <button type="submit" className="btn btn-blue">{editId ? 'Update' : 'Submit'}</button>
              <button type="button" className="btn btn-gray" onClick={resetForm}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* List */}
      {grievances.length === 0 ? (
        <div className="empty">No grievances found.</div>
      ) : (
        grievances.map(g => (
          <div className="card" key={g._id}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h4>{g.title}</h4>
              <span className={`badge ${g.status === 'Resolved' ? 'badge-resolved' : 'badge-pending'}`}>{g.status}</span>
            </div>
            <p>{g.description}</p>
            <div className="meta">Category: {g.category} | Date: {new Date(g.date).toLocaleDateString()}</div>
            <div className="actions">
              <button className="btn btn-blue" onClick={() => handleEdit(g)}>Edit</button>
              <button className="btn btn-red" onClick={() => handleDelete(g._id)}>Delete</button>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default Dashboard;
