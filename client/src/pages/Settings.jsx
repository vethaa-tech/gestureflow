import { useEffect, useState } from 'react';
import { getSettings, updateSettings } from '../services/api';

function Settings() {
  const [cursorSensitivity, setCursorSensitivity] = useState(5);
  const [gestureSensitivity, setGestureSensitivity] = useState(5);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    getSettings()
      .then((data) => {
        setCursorSensitivity(data.cursorSensitivity);
        setGestureSensitivity(data.gestureSensitivity);
      })
      .catch((err) => setError(err.message));
  }, []);

  const handleSave = async () => {
    setMessage('');
    setError('');
    try {
      await updateSettings({ cursorSensitivity, gestureSensitivity });
      setMessage('Settings saved.');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h2 className="page-title">Settings</h2>
      {error && <div className="error">{error}</div>}
      {message && <div className="badge ok" style={{ marginBottom: 14 }}>{message}</div>}

      <div className="panel">
        <p style={{ marginBottom: 8 }}>Cursor sensitivity: {cursorSensitivity}</p>
        <input
          type="range"
          min="1"
          max="10"
          value={cursorSensitivity}
          onChange={(e) => setCursorSensitivity(Number(e.target.value))}
          style={{ width: '100%', maxWidth: 360, marginBottom: 20 }}
        />

        <p style={{ marginBottom: 8 }}>Gesture sensitivity: {gestureSensitivity}</p>
        <input
          type="range"
          min="1"
          max="10"
          value={gestureSensitivity}
          onChange={(e) => setGestureSensitivity(Number(e.target.value))}
          style={{ width: '100%', maxWidth: 360, marginBottom: 20 }}
        />

        <div>
          <button className="btn" onClick={handleSave}>
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
}

export default Settings;