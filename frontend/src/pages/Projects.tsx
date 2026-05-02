import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Layout } from '../components/Layout';
import { Plus } from 'lucide-react';

export const Projects: React.FC = () => {
  const [projects, setProjects] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const fetchProjects = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/projects');
      setProjects(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/projects', { name, description });
      setShowModal(false);
      setName('');
      setDescription('');
      fetchProjects();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <Layout>
      <div className="flex justify-between items-center mb-4 animate-fade-in">
        <h1>Projects</h1>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={20} />
          New Project
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
        {projects.map(project => (
          <Link to={`/projects/${project.id}`} key={project.id} className="glass" style={{ padding: '24px', display: 'block', color: 'inherit', textDecoration: 'none' }}>
            <h3 style={{ marginBottom: '8px', color: 'var(--accent-primary)' }}>{project.name}</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '16px' }}>{project.description || 'No description'}</p>
            <div className="flex items-center gap-4 text-secondary" style={{ fontSize: '0.85rem' }}>
              <span>Members: {project.members.length}</span>
            </div>
          </Link>
        ))}
        {projects.length === 0 && <p style={{ color: 'var(--text-secondary)' }}>No projects found. Create one to get started!</p>}
      </div>

      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
          <div className="glass" style={{ padding: '30px', width: '100%', maxWidth: '400px' }}>
            <h2 style={{ marginBottom: '20px' }}>Create Project</h2>
            <form onSubmit={handleCreate}>
              <div className="input-group">
                <label>Name</label>
                <input required type="text" className="input-field" value={name} onChange={e => setName(e.target.value)} />
              </div>
              <div className="input-group">
                <label>Description</label>
                <textarea className="input-field" value={description} onChange={e => setDescription(e.target.value)} rows={3} />
              </div>
              <div className="flex justify-between mt-4">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
};
