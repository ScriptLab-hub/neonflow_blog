import React from 'react';
import { HashRouter } from 'react-router-dom';
import { AuthProvider } from './src/context/AuthContext';
import { AppRoutes } from './src/routes';

const App: React.FC = () => {
  return (
    <HashRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </HashRouter>
  );
};

export default App;