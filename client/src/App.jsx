import { useState } from 'react';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import VirtualMouse from './pages/VirtualMouse';
import SessionHistory from './pages/SessionHistory';
import Settings from './pages/Settings';

function App() {
  const [page, setPage] = useState('dashboard');

  return (
    <div className="layout">
      <Sidebar page={page} onNavigate={setPage} />
      <div className="main">
        <Navbar />
        <main className="content">
          {page === 'dashboard' && <Dashboard />}
          {page === 'mouse' && <VirtualMouse />}
          {page === 'history' && <SessionHistory />}
          {page === 'settings' && <Settings />}
        </main>
      </div>
    </div>
  );
}

export default App;