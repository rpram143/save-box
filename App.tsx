import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { Features } from './components/Features';
import { Footer } from './components/Footer';
import { Dashboard } from './components/Dashboard';
import { Register } from './components/Register';
import { Login } from './components/Login';
import { AdminPortal } from './admin/AdminPortal';
import { PageTransition } from './components/PageTransition';

function App() {
  const [currentUser, setCurrentUser] = useState<string | null>(localStorage.getItem('savebox_user'));
  const [isDark, setIsDark] = useState(false);
  const [isAdminMode, setIsAdminMode] = useState(window.location.hash === '#admin');
  const location = useLocation();

  // Toggle Dark Mode Class on Document
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  // Handle Hash Routing for Admin
  useEffect(() => {
    const handleHashChange = () => {
      setIsAdminMode(window.location.hash === '#admin');
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);



  const toggleTheme = () => setIsDark(!isDark);

  const handleLoginSuccess = (email: string) => {
    setCurrentUser(email);
    localStorage.setItem('savebox_user', email);
    window.scrollTo(0, 0);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('savebox_user');
  };

  if (isAdminMode) {
    return <AdminPortal onExit={() => window.location.hash = ''} />;
  }

  const showNavbarAndFooter = location.pathname !== '/dashboard';

  return (
    <div className={`min-h-screen transition-colors duration-500 ${showNavbarAndFooter ? 'bg-white dark:bg-slate-900' : 'bg-slate-50 dark:bg-slate-950'}`}>
      {showNavbarAndFooter && (
        <Navbar isDark={isDark} toggleTheme={toggleTheme} currentUser={currentUser} onLogout={handleLogout} />
      )}
      <main className="w-full">
        <AnimatePresence mode="wait">
          <div key={location.pathname} className="w-full">
            <Routes location={location}>
              <Route path="/" element={
                <PageTransition>
                  <Hero onOpenAuth={() => { }} />
                  <Features />
                </PageTransition>
              } />
              <Route path="/register" element={
                <PageTransition>
                  {currentUser ? <Navigate to="/dashboard" /> : <Register onLoginSuccess={handleLoginSuccess} />}
                </PageTransition>
              } />
              <Route path="/login" element={
                <PageTransition>
                  {currentUser ? <Navigate to="/dashboard" /> : <Login onLoginSuccess={handleLoginSuccess} />}
                </PageTransition>
              } />
              <Route path="/dashboard" element={
                <PageTransition>
                  {currentUser ? <Dashboard currentUser={currentUser} onLogout={handleLogout} /> : <Navigate to="/" />}
                </PageTransition>
              } />
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </div>
        </AnimatePresence>
      </main>
      {showNavbarAndFooter && <Footer />}
    </div>
  );
}

export default App;