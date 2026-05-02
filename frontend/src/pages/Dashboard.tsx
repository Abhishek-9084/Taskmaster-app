import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Layout } from '../components/Layout';
import { AlertCircle, CheckCircle, Clock, ListTodo } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/dashboard');
        setData(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchDashboard();
  }, []);

  if (!data) return <Layout><p>Loading...</p></Layout>;

  return (
    <Layout>
      <div className="animate-fade-in">
        <h1 style={{ marginBottom: '30px' }}>Dashboard Overview</h1>
        
        <div className="stats-grid">
          <div className="stat-card glass" style={{ borderLeft: '4px solid var(--accent-primary)' }}>
            <div className="flex items-center gap-4">
              <ListTodo size={32} color="var(--accent-primary)" />
              <div>
                <div className="title">Total Tasks</div>
                <div className="value">{data.totalTasks}</div>
              </div>
            </div>
          </div>
          <div className="stat-card glass" style={{ borderLeft: '4px solid var(--warning)' }}>
            <div className="flex items-center gap-4">
              <Clock size={32} color="var(--warning)" />
              <div>
                <div className="title">In Progress</div>
                <div className="value">{data.statusCounts.IN_PROGRESS}</div>
              </div>
            </div>
          </div>
          <div className="stat-card glass" style={{ borderLeft: '4px solid var(--success)' }}>
            <div className="flex items-center gap-4">
              <CheckCircle size={32} color="var(--success)" />
              <div>
                <div className="title">Completed</div>
                <div className="value">{data.statusCounts.DONE}</div>
              </div>
            </div>
          </div>
          <div className="stat-card glass" style={{ borderLeft: '4px solid var(--danger)' }}>
            <div className="flex items-center gap-4">
              <AlertCircle size={32} color="var(--danger)" />
              <div>
                <div className="title">Overdue Tasks</div>
                <div className="value" style={{ color: data.overdue > 0 ? 'var(--danger)' : 'inherit' }}>
                  {data.overdue}
                </div>
              </div>
            </div>
          </div>
        </div>

        {data.overdueTasks.length > 0 && (
          <div style={{ marginTop: '40px' }}>
            <h2 style={{ marginBottom: '20px', color: 'var(--danger)' }}>Action Required: Overdue Tasks</h2>
            <div style={{ display: 'grid', gap: '16px' }}>
              {data.overdueTasks.map((task: any) => (
                <div key={task.id} className="task-card" style={{ borderColor: 'var(--danger)' }}>
                  <h4>{task.title}</h4>
                  <p>Project: {task.project.name}</p>
                  <div className="task-meta">
                    <span style={{ color: 'var(--danger)' }}>Due: {new Date(task.dueDate).toLocaleDateString()}</span>
                    <span className="status-badge status-todo">{task.status.replace('_', ' ')}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};
