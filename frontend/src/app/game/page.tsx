'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useSocket } from '@/hooks/useSocket';
import { GameCanvas } from '@/components/GameCanvas';
import { GameSidebar } from '@/components/GameSidebar';
import { Direction } from '@/types';

export default function GamePage() {
  const router = useRouter();
  const [playerName, setPlayerName] = useState<string>('');
  const [hasJoined, setHasJoined] = useState(false);
  const { gameState, isConnected, error, joinGame, movePlayer, startGame, leaveGame, socketId } = useSocket();

  useEffect(() => {
    // Recuperar nome do jogador do localStorage
    const savedName = localStorage.getItem('playerName');
    if (!savedName) {
      router.push('/');
      return;
    }
    setPlayerName(savedName);
  }, [router]);

  useEffect(() => {
    // Entrar no jogo quando conectado e nome disponível
    if (isConnected && playerName && !hasJoined) {
      joinGame(playerName);
      setHasJoined(true);
    }
  }, [isConnected, playerName, hasJoined, joinGame]);

  // Controles do teclado
  const handleKeyPress = useCallback((event: KeyboardEvent) => {
    if (!gameState?.gameStarted) {
      if (event.code === 'Space') {
        event.preventDefault();
        startGame();
      }
      return;
    }

    let direction: Direction | null = null;
    
    switch (event.code) {
      case 'ArrowUp':
        direction = 'up';
        break;
      case 'ArrowDown':
        direction = 'down';
        break;
      case 'ArrowLeft':
        direction = 'left';
        break;
      case 'ArrowRight':
        direction = 'right';
        break;
    }

    if (direction) {
      event.preventDefault();
      movePlayer(direction);
    }
  }, [gameState?.gameStarted, movePlayer, startGame]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyPress);
    return () => {
      window.removeEventListener('keydown', handleKeyPress);
    };
  }, [handleKeyPress]);

  // Cleanup ao desmontar componente
  useEffect(() => {
    return () => {
      if (hasJoined) {
        leaveGame();
      }
    };
  }, [hasJoined, leaveGame]);

  if (error) {
    return (
      <div className="login-container">
        <div className="login-form">
          <h1 className="login-title">❌ Erro de Conexão</h1>
          <p className="login-subtitle">{error}</p>
          <button 
            className="login-button"
            onClick={() => window.location.reload()}
          >
            Tentar Novamente
          </button>
          <button 
            className="login-button"
            onClick={() => router.push('/')}
            style={{ marginTop: '10px', background: '#666' }}
          >
            Voltar ao Início
          </button>
        </div>
      </div>
    );
  }

  if (!isConnected) {
    return (
      <div className="login-container">
        <div className="login-form">
          <h1 className="login-title">🔄 Conectando...</h1>
          <p className="login-subtitle">Aguarde enquanto conectamos ao servidor.</p>
        </div>
      </div>
    );
  }

  if (!gameState) {
    return (
      <div className="login-container">
        <div className="login-form">
          <h1 className="login-title">⏳ Carregando...</h1>
          <p className="login-subtitle">Carregando estado do jogo...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="game-container">
      <div className="game-canvas-container">
        <GameCanvas 
          gameState={gameState} 
          currentPlayerId={socketId}
        />
      </div>
      
      <GameSidebar 
        gameState={gameState} 
        currentPlayerId={socketId}
        onStartGame={startGame}
      />
    </div>
  );
}
