import React, { useEffect, useRef } from 'react';
import { GameState, Player, PowerUp } from '@/types';

interface GameCanvasProps {
  gameState: GameState;
  currentPlayerId?: string;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({ gameState, currentPlayerId }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Limpar canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Desenhar fundo espacial
    drawBackground(ctx, canvas.width, canvas.height);

    // Desenhar power-ups
    gameState.powerUps.forEach(powerUp => {
      drawPowerUp(ctx, powerUp);
    });

    // Desenhar jogadores
    gameState.players.forEach(player => {
      drawPlayer(ctx, player, player.id === currentPlayerId);
    });

    // Desenhar informações do jogo se não iniciado
    if (!gameState.gameStarted && !gameState.gameEnded) {
      drawWaitingMessage(ctx, canvas.width, canvas.height, gameState.players.length);
    }

    // Desenhar mensagem de fim de jogo
    if (gameState.gameEnded && gameState.winner) {
      drawGameOverMessage(ctx, canvas.width, canvas.height, gameState.winner);
    }

  }, [gameState, currentPlayerId]);

  const drawBackground = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    // Fundo escuro
    ctx.fillStyle = '#0f0f23';
    ctx.fillRect(0, 0, width, height);

    // Estrelas
    ctx.fillStyle = 'white';
    for (let i = 0; i < 100; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const size = Math.random() * 2;
      ctx.fillRect(x, y, size, size);
    }

    // Grid sutil
    ctx.strokeStyle = 'rgba(0, 255, 136, 0.1)';
    ctx.lineWidth = 1;
    const gridSize = 50;
    
    for (let x = 0; x <= width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    
    for (let y = 0; y <= height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
  };

  const drawPlayer = (ctx: CanvasRenderingContext2D, player: Player, isCurrentPlayer: boolean) => {
    const { position, color, name } = player;
    const { playerRadius } = gameState.gameSettings;

    // Nave (triângulo)
    ctx.fillStyle = color;
    ctx.strokeStyle = isCurrentPlayer ? '#fff' : color;
    ctx.lineWidth = isCurrentPlayer ? 3 : 1;

    ctx.beginPath();
    // Triângulo apontando para cima
    ctx.moveTo(position.x + playerRadius, position.y); // topo
    ctx.lineTo(position.x, position.y + playerRadius * 2); // esquerda inferior
    ctx.lineTo(position.x + playerRadius * 2, position.y + playerRadius * 2); // direita inferior
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Nome do jogador
    ctx.fillStyle = 'white';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(name, position.x + playerRadius, position.y - 5);

    // Indicador do jogador atual
    if (isCurrentPlayer) {
      ctx.strokeStyle = '#00ff88';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(position.x + playerRadius, position.y + playerRadius, playerRadius + 5, 0, 2 * Math.PI);
      ctx.stroke();
    }
  };

  const drawPowerUp = (ctx: CanvasRenderingContext2D, powerUp: PowerUp) => {
    const { position, color, type } = powerUp;
    const { powerUpRadius } = gameState.gameSettings;

    // Círculo brilhante
    ctx.fillStyle = color;
    ctx.strokeStyle = 'white';
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.arc(position.x + powerUpRadius, position.y + powerUpRadius, powerUpRadius, 0, 2 * Math.PI);
    ctx.fill();
    ctx.stroke();

    // Ícone do tipo de power-up
    ctx.fillStyle = 'white';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';
    
    let icon = '';
    switch (type) {
      case 'score':
        icon = '⭐';
        break;
      case 'speed':
        icon = '⚡';
        break;
      case 'shield':
        icon = '🛡️';
        break;
    }
    
    ctx.fillText(icon, position.x + powerUpRadius, position.y + powerUpRadius + 4);

    // Efeito brilho
    const gradient = ctx.createRadialGradient(
      position.x + powerUpRadius, position.y + powerUpRadius, 0,
      position.x + powerUpRadius, position.y + powerUpRadius, powerUpRadius + 10
    );
    gradient.addColorStop(0, `${color}33`);
    gradient.addColorStop(1, 'transparent');
    
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(position.x + powerUpRadius, position.y + powerUpRadius, powerUpRadius + 10, 0, 2 * Math.PI);
    ctx.fill();
  };

  const drawWaitingMessage = (
    ctx: CanvasRenderingContext2D, 
    width: number, 
    height: number, 
    playerCount: number
  ) => {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = '#00ff88';
    ctx.font = 'bold 24px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Aguardando início do jogo...', width / 2, height / 2 - 30);

    ctx.fillStyle = 'white';
    ctx.font = '16px Arial';
    ctx.fillText(`Jogadores conectados: ${playerCount}`, width / 2, height / 2);
    ctx.fillText('Pressione ESPAÇO para iniciar o jogo', width / 2, height / 2 + 30);
  };

  const drawGameOverMessage = (
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    winner: Player
  ) => {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = '#FFD700';
    ctx.font = 'bold 32px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('🏆 JOGO FINALIZADO! 🏆', width / 2, height / 2 - 60);

    ctx.fillStyle = winner.color;
    ctx.font = 'bold 24px Arial';
    ctx.fillText(`Vencedor: ${winner.name}`, width / 2, height / 2 - 20);

    ctx.fillStyle = 'white';
    ctx.font = '20px Arial';
    ctx.fillText(`Pontuação: ${winner.score}`, width / 2, height / 2 + 20);

    ctx.font = '16px Arial';
    ctx.fillText('Recarregue a página para jogar novamente', width / 2, height / 2 + 60);
  };

  return (
    <canvas
      ref={canvasRef}
      className="game-canvas"
      width={gameState.gameSettings.mapWidth}
      height={gameState.gameSettings.mapHeight}
    />
  );
};
