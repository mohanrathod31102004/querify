import React, { useState, useEffect, useCallback } from 'react';
import { AuthPage } from './components/AuthPage';
import { QuerifyApp } from './QuerifyApp';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Check for an existing session token on initial application load.
  useEffect(() => {
    const token = localStorage.getItem('authToken');
    if (token) {
      setIsAuthenticated(true);
    }
  }, []);

  // Callback for successful login/registration.
  const handleLoginSuccess = useCallback(() => {
    // In a real application, you would store a JWT or session cookie here.
    localStorage.setItem('authToken', 'mock-user-session-token');
    setIsAuthenticated(true);
  }, []);

  // Callback for logging out.
  const handleLogout = useCallback(() => {
    localStorage.removeItem('authToken');
    setIsAuthenticated(false);
  }, []);

  return (
    <div className="font-sans">
      {isAuthenticated ? (
        <QuerifyApp onLogout={handleLogout} />
      ) : (
        <AuthPage onLoginSuccess={handleLoginSuccess} />
      )}
    </div>
  );
};

export default App;
