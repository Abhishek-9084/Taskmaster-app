import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { Layout } from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { Plus, Users } from 'lucide-react';

export const ProjectBoard: React.FC = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [project, setProject] = useState<any>(null);
  
  // Modals
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showMemberModal, setShowMemberModal] = useState(false);

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('TODO');
  const [assigneeId, setAssigneeId] = useState('');
  const [dueDate, setDueDate] = useState('');

  const [memberEmail, setMemberEmail] = useState('');
  const [memberRole, setMemberRole] = useState('MEMBER');

  const fetchProject = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/projects/${id}`);
      setProject(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchProject();
  }, [id]);

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post(`http://localhost:5000/api/projects/${id}/tasks`, {
        title, description, status, assigneeId: assigneeId || null, dueDate
      });
      setShowTaskModal(false);
      fetchProject();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post(`http://localhost:5000/api/projects/${id}/members`, {
        email: memberEmail, role: memberRole
      });
      setShowMemberModal(false);
      setMemberEmail('');
      fetchProject();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Error adding member');
    }
  };

  const updateTaskStatus = async (taskId: string, newStatus: string) => {
    try {
      await axios.patch(`http://localhost:5000/api/dashboard/task/${taskId}`, { status: newStatus });
      fetchProject();
    } catch (err) {
      console.error(err);
    }
  };

  if (!project) return <Layout><p>Loading...</p></Layout>;

  const isAdmin = project.members.find((m: any) => m.userId === user?.id)?.role === 'ADMIN';

  const renderColumn = (columnStatus: string, title: string) => {
    const tasks = project.tasks.filter((t: any) => t.status === columnStatus);
    
    return (
      <div className="board-column">
        <h3>
          {title}
          <span style={{ background: 'var(--bg-input)', padding: '2px 8px', borderRadius: '12px', fontSize: '0.8rem' }}>{tasks.length}</span>
        </h3>
        <div style={{ minHeight: '100px' }}>
          {tasks.map((task: any) => (
            <div key={task.id} className="task-card">
              <h4>{task.title}</h4>
              {task.description && <p>{task.description}</p>}
              <div className="task-meta" style={{ marginBottom: '12px' }}>
                <span>{task.assignee ? task.assignee.name : 'Unassigned'}</span>
                {task.dueDate && <span>{new Date(task.dueDate).toLocaleDateString()}</span>}
              </div>
              <select 
                className="input-field" 
                style={{ width: '100%', padding: '4px 8px', fontSize: '0.85rem' }}
                value={task.status}
                onChange={(e) => updateTaskStatus(task.id, e.target.value)}
              >
                <option value="TODO">To Do</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="DONE">Done</option>
              </select>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <Layout>
      <div className="flex justify-between items-center mb-4 animate-fade-in">
        <div>
          <h1 style={{ marginBottom: '8px' }}>{project.name}</h1>
          <p style={{ color: 'var(--text-secondary)' }}>{project.description}</p>
        </div>
        <div className="flex gap-4">
          <button className="btn btn-secondary" onClick={() => setShowMemberModal(true)}>
            <Users size={20} />
            Team ({project.members.length})
          </button>
          <button className="btn btn-primary" onClick={() => setShowTaskModal(true)}>
            <Plus size={20} />
            Add Task
          </button>
        </div>
      </div>

      <div className="board animate-fade-in" style={{ marginTop: '40px' }}>
        {renderColumn('TODO', 'To Do')}
        {renderColumn('IN_PROGRESS', 'In Progress')}
        {renderColumn('DONE', 'Done')}
      </div>

      {/* Modals */}
      {showTaskModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
          <div className="glass" style={{ padding: '30px', width: '100%', maxWidth: '400px' }}>
            <h2 style={{ marginBottom: '20px' }}>Add Task</h2>
            <form onSubmit={handleCreateTask}>
              <div className="input-group">
                <label>Title</label>
                <input required type="text" className="input-field" value={title} onChange={e => setTitle(e.target.value)} />
              </div>
              <div className="input-group">
                <label>Description</label>
                <textarea className="input-field" value={description} onChange={e => setDescription(e.target.value)} rows={2} />
              </div>
              <div className="input-group">
                <label>Assign To</label>
                <select className="input-field" value={assigneeId} onChange={e => setAssigneeId(e.target.value)}>
                  <option value="">Unassigned</option>
                  {project.members.map((m: any) => (
                    <option key={m.userId} value={m.userId}>{m.user.name}</option>
                  ))}
                </select>
              </div>
              <div className="input-group">
                <label>Due Date</label>
                <input type="date" className="input-field" value={dueDate} onChange={e => setDueDate(e.target.value)} />
              </div>
              <div className="flex justify-between mt-4">
                <button type="button" className="btn btn-secondary" onClick={() => setShowTaskModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create Task</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showMemberModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
          <div className="glass" style={{ padding: '30px', width: '100%', maxWidth: '500px' }}>
            <h2 style={{ marginBottom: '20px' }}>Team Members</h2>
            
            <div style={{ marginBottom: '20px', maxHeight: '200px', overflowY: 'auto' }}>
              {project.members.map((m: any) => (
                <div key={m.id} className="flex justify-between items-center glass" style={{ padding: '12px', marginBottom: '8px' }}>
                  <div>
                    <div style={{ fontWeight: 500 }}>{m.user.name}</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{m.user.email}</div>
                  </div>
                  <span className={`status-badge ${m.role === 'ADMIN' ? 'status-in-progress' : 'status-todo'}`}>
                    {m.role}
                  </span>
                </div>
              ))}
            </div>

            {isAdmin && (
              <form onSubmit={handleAddMember} style={{ marginTop: '30px', borderTop: '1px solid var(--border)', paddingTop: '20px' }}>
                <h3 style={{ marginBottom: '16px', fontSize: '1.1rem' }}>Add New Member</h3>
                <div className="input-group">
                  <label>User Email</label>
                  <input required type="email" className="input-field" value={memberEmail} onChange={e => setMemberEmail(e.target.value)} />
                </div>
                <div className="input-group">
                  <label>Role</label>
                  <select className="input-field" value={memberRole} onChange={e => setMemberRole(e.target.value)}>
                    <option value="MEMBER">Member</option>
                    <option value="ADMIN">Admin</option>
                  </select>
                </div>
                <button type="submit" className="btn btn-primary w-full mt-4">Add to Project</button>
              </form>
            )}
            
            <button className="btn btn-secondary w-full mt-4" onClick={() => setShowMemberModal(false)}>Close</button>
          </div>
        </div>
      )}
    </Layout>
  );
};
