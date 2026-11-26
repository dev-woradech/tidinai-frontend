import React, { useEffect, useState } from 'react';
import { api } from './api';
import Navbar from './components/Navbar';
import AuthModal from './components/AuthModal';
import LandingPage from './pages/LandingPage';
import MapWorkspace from './pages/MapWorkspace';
import DashboardPage from './pages/DashboardPage';
import AboutPage from './pages/AboutPage';

export default function App() {
  const [activePage, setActivePage] = useState('landing'); // 'landing' | 'map' | 'dashboard' | 'about'
  const [role, setRole] = useState('citizen'); // 'citizen' | 'investor'
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('tidinai_user');
      return saved ? JSON.parse(saved) : null;
    } catch (_) {
      return null;
    }
  });
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [pendingRoleAfterAuth, setPendingRoleAfterAuth] = useState(null);
  const [overviewData, setOverviewData] = useState(null);
  const [mapCenter, setMapCenter] = useState(null);

  useEffect(() => {
    api
      .getOverview()
      .then((data) => setOverviewData(data))
      .catch((err) => console.error('Overview load warning:', err));
  }, []);

  const handleSelectRole = (targetRole) => {
    if (targetRole === 'investor' && !user) {
      setPendingRoleAfterAuth('investor');
      setAuthModalOpen(true);
      return;
    }
    setRole(targetRole);
  };

  const handleEnterMapWithRole = (targetRole) => {
    if (targetRole === 'investor' && !user) {
      setPendingRoleAfterAuth('investor');
      setAuthModalOpen(true);
      setActivePage('map');
      return;
    }
    setRole(targetRole);
    setActivePage('map');
  };

  const handleJumpDistrict = (districtName, centerObj) => {
    if (centerObj) {
      setMapCenter(centerObj);
    }
    setActivePage('map');
  };

  const handleAuthSuccess = (loggedInUser) => {
    setUser(loggedInUser);
    if (pendingRoleAfterAuth) {
      setRole(pendingRoleAfterAuth);
      setPendingRoleAfterAuth(null);
    } else {
      setRole('investor');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('tidinai_token');
    localStorage.removeItem('tidinai_user');
    setUser(null);
    setRole('citizen');
  };

  return (
    <div
      className={`flex flex-col bg-[#F4F7F2] text-[#10231D] ${
        activePage === 'map' ? 'h-screen overflow-hidden' : 'min-h-screen'
      }`}
    >
      <Navbar
        activePage={activePage}
        setActivePage={setActivePage}
        role={role}
        onSelectRole={handleSelectRole}
        user={user}
        onOpenAuth={() => {
          setPendingRoleAfterAuth('investor');
          setAuthModalOpen(true);
        }}
        onLogout={handleLogout}
      />

      <main className={`flex-1 ${activePage === 'map' ? 'min-h-0 flex flex-col' : ''}`}>
        {activePage === 'landing' && (
          <LandingPage
            overview={overviewData}
            onEnterMap={handleEnterMapWithRole}
            onJumpDistrict={handleJumpDistrict}
            onOpenDashboard={() => setActivePage('dashboard')}
          />
        )}

        {activePage === 'map' && (
          <MapWorkspace
            role={role}
            onSelectRole={handleSelectRole}
            user={user}
            onOpenAuth={() => {
              setPendingRoleAfterAuth('investor');
              setAuthModalOpen(true);
            }}
            initialCenter={mapCenter}
          />
        )}

        {activePage === 'dashboard' && (
          <DashboardPage
            overview={overviewData}
            onEnterMap={handleEnterMapWithRole}
            onJumpDistrict={handleJumpDistrict}
          />
        )}

        {activePage === 'about' && (
          <AboutPage onEnterMap={handleEnterMapWithRole} />
        )}
      </main>

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />
    </div>
  );
}
