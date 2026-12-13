import { useEffect, useState } from 'react';
import { getStats } from '../services/api';

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getStats()
      .then(setStats)
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div>
      <h2 className="page-title">Dashboard</h2>
      {error && <div className="error">{error}</div>}
      {!stats && !error && <p className="muted">Loading...</p>}

      {stats && (
        <>
          <div className="cards">
            <div className="card">
              <div className="label">Total Sessions</div>
              <div className="value">{stats.totalSessions}</div>
            </div>
            <div className="card">
              <div className="label">Total Clicks</div>
              <div className="value">{stats.totalClicks}</div>
            </div>
            <div className="card">
              <div className="label">Total Scrolls</div>
              <div className="value">{stats.totalScrolls}</div>
            </div>
            <div className="card">
              <div className="label">Total Drags</div>
              <div className="value">{stats.totalDrags}</div>
            </div>
          </div>

          <div className="panel">
            <h3 style={{ marginBottom: 12 }}>Recent Activity</h3>
            {stats.recentActivity.length === 0 ? (
              <p className="muted">No activity yet. Start the camera on the Virtual Mouse page.</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Gesture</th>
                    <th>Action</th>
                    <th>Time</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentActivity.map((a) => (
                    <tr key={a._id}>
                      <td>{a.gestureType}</td>
                      <td>{a.action}</td>
                      <td>{new Date(a.timestamp).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default Dashboard;