import { useEffect, useState } from 'react';
import { getSessions } from '../services/api';

const formatTime = (value) => (value ? new Date(value).toLocaleString() : '-');

const formatDuration = (seconds) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
};

function SessionHistory() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getSessions()
      .then(setSessions)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h2 className="page-title">Session History</h2>
      {error && <div className="error">{error}</div>}
      {loading && <p className="muted">Loading...</p>}

      {!loading && !error && sessions.length === 0 && (
        <p className="muted">No sessions yet.</p>
      )}

      {sessions.length > 0 && (
        <div className="panel" style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Start</th>
                <th>End</th>
                <th>Duration</th>
                <th>Clicks</th>
                <th>Scrolls</th>
                <th>Drags</th>
                <th>Gesture usage</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {sessions.map((s) => (
                <tr key={s._id}>
                  <td>{formatTime(s.startTime)}</td>
                  <td>{formatTime(s.endTime)}</td>
                  <td>{formatDuration(s.duration)}</td>
                  <td>{s.clickCount}</td>
                  <td>{s.scrollCount}</td>
                  <td>{s.dragCount}</td>
                  <td>
                    move {s.gestureUsage.move}, click {s.gestureUsage.click}, scroll{' '}
                    {s.gestureUsage.scroll}, drag {s.gestureUsage.drag}, pause{' '}
                    {s.gestureUsage.pause}
                  </td>
                  <td>{s.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default SessionHistory;