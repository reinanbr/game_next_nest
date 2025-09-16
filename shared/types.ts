// Posição 2D
export interface Position {
  x: number;
  y: number;
}

// Dimensões 2D
export interface Dimensions {
  width: number;
  height: number;
}

// Dados do jogador
export interface Player {
  id: string;
  name: string;
  position: Position;
  score: number;
  color: string;
  isConnected: boolean;
}

// Power-up no jogo
export interface PowerUp {
  id: string;
  position: Position;
  type: 'score' | 'speed' | 'shield';
  value: number;
  color: string;
}

// Estado completo do jogo
export interface GameState {
  players: Player[];
  powerUps: PowerUp[];
  gameStarted: boolean;
  gameEnded: boolean;
  timeRemaining: number;
  winner?: Player;
  maxPlayers: number;
  gameSettings: GameSettings;
}

// Configurações do jogo
export interface GameSettings {
  mapWidth: number;
  mapHeight: number;
  gameDuration: number; // em segundos
  powerUpSpawnRate: number; // por segundo
  maxPowerUps: number;
  playerSpeed: number;
  powerUpRadius: number;
  playerRadius: number;
}

// Direção de movimento
export type Direction = 'up' | 'down' | 'left' | 'right';

// Dados para entrada no jogo
export interface JoinGameData {
  playerName: string;
}

// Dados de movimento do jogador
export interface PlayerMovementData {
  direction: Direction;
  playerId: string;
}

// Resultado da colisão
export interface CollisionResult {
  occurred: boolean;
  powerUp?: PowerUp;
  player?: Player;
}
