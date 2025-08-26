import React, { useState } from 'react';
import LoginPage from './LoginPage';
import RegisterPage from './RegisterPage';
import DashboardPage from './DashboardPage';

type Page = 'login' | 'register' | 'dashboard';

const App: React.FC = () => {
  const [page, setPage] = useState<Page>('login');

  const navigate = (targetPage: Page) => {
    setPage(targetPage);
  };

  switch (page) {
    case 'login':
      return <LoginPage onNavigate={navigate} />;
    case 'register':
      return <RegisterPage onNavigate={navigate} />;
    case 'dashboard':
      return <DashboardPage onNavigate={navigate} />;
    default:
      return <LoginPage onNavigate={navigate} />;
  }
};

export default App;