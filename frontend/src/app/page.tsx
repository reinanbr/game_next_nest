'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const [playerName, setPlayerName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!playerName.trim()) {
      alert('Por favor, insira seu nome!');
      return;
    }

    if (playerName.trim().length > 20) {
      alert('Nome muito longo! Use até 20 caracteres.');
      return;
    }

    setIsLoading(true);
    
    // Salvar o nome do jogador no localStorage
    localStorage.setItem('playerName', playerName.trim());
    
    // Navegar para a página do jogo
    router.push('/game');
  };

  return (
    <div className="login-container">
      <div className="login-form">
        <h1 className="login-title">🚀 Cosmic Run</h1>
        <p className="login-subtitle">
          Entre no campo estelar e colete power-ups para vencer!
        </p>
        
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label htmlFor="playerName" className="input-label">
              Nome do Jogador
            </label>
            <input
              id="playerName"
              type="text"
              className="input-field"
              placeholder="Digite seu nome..."
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              maxLength={20}
              disabled={isLoading}
              autoFocus
            />
          </div>
          
          <button
            type="submit"
            className="login-button"
            disabled={isLoading || !playerName.trim()}
          >
            {isLoading ? 'Entrando...' : 'Entrar no Jogo'}
          </button>
        </form>
        
        <div style={{ marginTop: '30px', fontSize: '14px', opacity: 0.8 }}>
          <p>🎮 Use as setas do teclado para mover sua nave</p>
          <p>⭐ Colete power-ups para ganhar pontos</p>
          <p>⏱️ Seja o jogador com mais pontos quando o tempo acabar!</p>
        </div>
      </div>
    </div>
  );
}
