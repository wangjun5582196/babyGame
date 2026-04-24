import { useState } from 'react';
import HomePage from './pages/HomePage';
import GamePage from './pages/GamePage';

export default function App() {
  const [page, setPage] = useState('home');
  const [gameConfig, setGameConfig] = useState({ filter: 'unmastered' });

  if (page === 'game') {
    return (
      <GamePage
        config={gameConfig}
        onBack={() => setPage('home')}
      />
    );
  }

  return (
    <HomePage
      onStartGame={(cfg) => {
        setGameConfig(cfg);
        setPage('game');
      }}
    />
  );
}
