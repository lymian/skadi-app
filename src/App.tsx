import type { FC } from 'react';
import { AuthProvider } from './context/AuthContext';
import AppRouter from './router/AppRouter';

const App: FC = () => {
  return (
    <AuthProvider>
      <AppRouter />
    </AuthProvider>
  );
};

export default App;
