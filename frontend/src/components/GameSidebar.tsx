import React from 'react';
import { GameState } from '@/types';

interface GameSidebarProps {
  gameState: GameState;
  currentPlayerId?: string;
  onStartGame: () => void;
}

export const GameSidebar: React.FC<GameSidebarProps> = ({ 
  gameState, 
  currentPlayerId, 
  onStartGame 
}) => {
  const formatTime = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const sortedPlayers = [...gameState.players].sort((a, b) => b.score - a.score);
  const currentPlayer = gameState.players.find(p => p.id === currentPlayerId);

  return (
    <div className="game-sidebar">
      {/* Timer */}
      <div className="sidebar-section">
        <h3 className="sidebar-title">⏱️ Tempo Restante</h3>
        <div className={`timer ${gameState.timeRemaining <= 30 ? 'warning' : ''}`}>
          {formatTime(gameState.timeRemaining)}
        </div>
      </div>

      {/* Status do Jogo */}
      <div className="sidebar-section">
        <h3 className="sidebar-title">🎮 Status</h3>
        <div className="game-status">
          {!gameState.gameStarted && !gameState.gameEnded && (
            <>
              <p>Aguardando início...</p>
              <p>{gameState.players.length} jogador(es) conectado(s)</p>
              {gameState.players.length > 0 && (
                <button 
                  className="start-game-button" 
                  onClick={onStartGame}
                >
                  Iniciar Jogo
                </button>
              )}
            </>
          )}
          
          {gameState.gameStarted && !gameState.gameEnded && (
            <p style={{ color: '#00ff88', fontWeight: 'bold' }}>
              🚀 Jogo em andamento!
            </p>
          )}
          
          {gameState.gameEnded && (
            <div>
              <p style={{ color: '#FFD700', fontWeight: 'bold' }}>
                🏆 Jogo finalizado!
              </p>
              {gameState.winner && (
                <p>Vencedor: <strong>{gameState.winner.name}</strong></p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Placar */}
      <div className="sidebar-section">
        <h3 className="sidebar-title">🏆 Placar</h3>
        <ul className="player-list">
          {sortedPlayers.map((player, index) => (
            <li 
              key={player.id} 
              className="player-item"
              style={{ 
                borderLeftColor: player.color,
                background: player.id === currentPlayerId ? 'rgba(0, 255, 136, 0.1)' : undefined
              }}
            >
              <div>
                <span className="player-name">
                  {index === 0 && sortedPlayers.length > 1 ? '👑 ' : ''}
                  {player.name}
                  {player.id === currentPlayerId ? ' (Você)' : ''}
                </span>
              </div>
              <span className="player-score">{player.score}</span>
            </li>
          ))}
          {sortedPlayers.length === 0 && (
            <li className="player-item">
              <span>Nenhum jogador conectado</span>
            </li>
          )}
        </ul>
      </div>

      {/* Controles */}
      <div className="sidebar-section">
        <h3 className="sidebar-title">🎮 Controles</h3>
        <div className="controls">
          <p><span className="key">↑</span> Mover para cima</p>
          <p><span className="key">↓</span> Mover para baixo</p>
          <p><span className="key">←</span> Mover para esquerda</p>
          <p><span className="key">→</span> Mover para direita</p>
          <p><span className="key">ESPAÇO</span> Iniciar jogo</p>
        </div>
      </div>

      {/* Informações dos Power-ups */}
      <div className="sidebar-section">
        <h3 className="sidebar-title">⭐ Power-ups</h3>
        <div className="controls">
          <p><span style={{color: '#FFD700'}}>⭐</span> Pontos (+10)</p>
          <p><span style={{color: '#00FF00'}}>⚡</span> Velocidade (+5)</p>
          <p><span style={{color: '#0080FF'}}>🛡️</span> Escudo (+5)</p>
        </div>
      </div>

      {/* Estatísticas */}
      {currentPlayer && (
        <div className="sidebar-section">
          <h3 className="sidebar-title">📊 Suas Estatísticas</h3>
          <div className="controls">
            <p>Pontuação: <strong style={{color: '#00ff88'}}>{currentPlayer.score}</strong></p>
            <p>Posição: <strong style={{color: '#00ff88'}}>
              #{sortedPlayers.findIndex(p => p.id === currentPlayer.id) + 1}
            </strong></p>
          </div>
        </div>
      )}
    </div>
  );
};
