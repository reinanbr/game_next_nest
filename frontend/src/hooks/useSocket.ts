import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { GameState, JoinGameData, PlayerMovementData } from '@/types';
import { CLIENT_EVENTS, SERVER_EVENTS } from '@/events';

export const useSocket = () => {
  const socketRef = useRef<Socket | null>(null);
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const serverUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001';
    
    socketRef.current = io(serverUrl, {
      transports: ['websocket'],
    });

    const socket = socketRef.current;

    // Eventos de conexão
    socket.on('connect', () => {
      console.log('Conectado ao servidor');
      setIsConnected(true);
      setError(null);
    });

    socket.on('disconnect', () => {
      console.log('Desconectado do servidor');
      setIsConnected(false);
    });

    socket.on('connect_error', (err) => {
      console.error('Erro de conexão:', err);
      setError('Erro ao conectar com o servidor');
      setIsConnected(false);
    });

    // Eventos do jogo
    socket.on(SERVER_EVENTS.GAME_STATE_UPDATE, (state: GameState) => {
      setGameState(state);
    });

    socket.on(SERVER_EVENTS.PLAYER_JOINED, (player) => {
      console.log(`${player.name} entrou no jogo`);
    });

    socket.on(SERVER_EVENTS.PLAYER_LEFT, (data) => {
      console.log(`Jogador ${data.playerId} saiu do jogo`);
    });

    socket.on(SERVER_EVENTS.GAME_STARTED, () => {
      console.log('Jogo iniciado!');
    });

    socket.on(SERVER_EVENTS.GAME_OVER, (data) => {
      console.log('Jogo finalizado!', data);
      alert(`Jogo finalizado! Vencedor: ${data.winner?.name || 'Nenhum'}`);
    });

    socket.on(SERVER_EVENTS.ERROR, (data) => {
      console.error('Erro do servidor:', data.message);
      setError(data.message);
    });

    socket.on(SERVER_EVENTS.POWER_UP_COLLECTED, (data) => {
      console.log('Power-up coletado!', data);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const joinGame = (playerName: string) => {
    if (socketRef.current && isConnected) {
      const data: JoinGameData = { playerName };
      socketRef.current.emit(CLIENT_EVENTS.JOIN_GAME, data);
    }
  };

  const movePlayer = (direction: PlayerMovementData['direction']) => {
    if (socketRef.current && isConnected && gameState?.gameStarted) {
      const data: PlayerMovementData = {
        direction,
        playerId: socketRef.current.id || '',
      };
      socketRef.current.emit(CLIENT_EVENTS.PLAYER_MOVEMENT, data);
    }
  };

  const startGame = () => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit(CLIENT_EVENTS.START_GAME);
    }
  };

  const leaveGame = () => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit(CLIENT_EVENTS.LEAVE_GAME);
    }
  };

  return {
    gameState,
    isConnected,
    error,
    joinGame,
    movePlayer,
    startGame,
    leaveGame,
    socketId: socketRef.current?.id,
  };
};
