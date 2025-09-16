import { Injectable } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import {
  Player,
  PowerUp,
  GameState,
  GameSettings,
  Position,
  Direction,
  CollisionResult,
} from '../../../shared/types';

@Injectable()
export class GameService {
  private gameState: GameState;
  private gameTimer: NodeJS.Timeout | null = null;
  private powerUpTimer: NodeJS.Timeout | null = null;

  constructor() {
    this.initializeGame();
  }

  private initializeGame(): void {
    const settings: GameSettings = {
      mapWidth: 800,
      mapHeight: 600,
      gameDuration: 120, // 2 minutos
      powerUpSpawnRate: 2, // 2 por segundo
      maxPowerUps: 10,
      playerSpeed: 5,
      powerUpRadius: 15,
      playerRadius: 20,
    };

    this.gameState = {
      players: [],
      powerUps: [],
      gameStarted: false,
      gameEnded: false,
      timeRemaining: settings.gameDuration,
      maxPlayers: 8,
      gameSettings: settings,
    };
  }

  getGameState(): GameState {
    return { ...this.gameState };
  }

  addPlayer(socketId: string, name: string): Player {
    // Gerar posição aleatória para o jogador
    const position = this.generateRandomPosition();
    
    // Cores predefinidas para os jogadores
    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F'];
    const color = colors[this.gameState.players.length % colors.length];

    const player: Player = {
      id: socketId,
      name,
      position,
      score: 0,
      color,
      isConnected: true,
    };

    this.gameState.players.push(player);
    return player;
  }

  removePlayer(socketId: string): void {
    this.gameState.players = this.gameState.players.filter(
      (player) => player.id !== socketId
    );

    // Se não há mais jogadores, resetar o jogo
    if (this.gameState.players.length === 0) {
      this.stopGame();
      this.initializeGame();
    }
  }

  updatePlayerPosition(socketId: string, direction: Direction): void {
    const player = this.gameState.players.find((p) => p.id === socketId);
    if (!player || !this.gameState.gameStarted) return;

    const { playerSpeed } = this.gameState.gameSettings;
    const newPosition = { ...player.position };

    switch (direction) {
      case 'up':
        newPosition.y = Math.max(0, newPosition.y - playerSpeed);
        break;
      case 'down':
        newPosition.y = Math.min(
          this.gameState.gameSettings.mapHeight - this.gameState.gameSettings.playerRadius * 2,
          newPosition.y + playerSpeed
        );
        break;
      case 'left':
        newPosition.x = Math.max(0, newPosition.x - playerSpeed);
        break;
      case 'right':
        newPosition.x = Math.min(
          this.gameState.gameSettings.mapWidth - this.gameState.gameSettings.playerRadius * 2,
          newPosition.x + playerSpeed
        );
        break;
    }

    player.position = newPosition;

    // Verificar colisões com power-ups
    this.checkPowerUpCollisions(player);
  }

  startGame(): void {
    if (this.gameState.gameStarted || this.gameState.players.length === 0) return;

    this.gameState.gameStarted = true;
    this.gameState.gameEnded = false;
    this.gameState.timeRemaining = this.gameState.gameSettings.gameDuration;

    // Gerar power-ups iniciais
    this.generateInitialPowerUps();

    // Iniciar timer do jogo
    this.startGameTimer();

    // Iniciar geração de power-ups
    this.startPowerUpGeneration();
  }

  stopGame(): void {
    this.gameState.gameStarted = false;
    this.gameState.gameEnded = true;

    // Determinar vencedor
    if (this.gameState.players.length > 0) {
      this.gameState.winner = this.gameState.players.reduce((prev, current) =>
        prev.score > current.score ? prev : current
      );
    }

    // Limpar timers
    if (this.gameTimer) {
      clearInterval(this.gameTimer);
      this.gameTimer = null;
    }
    if (this.powerUpTimer) {
      clearInterval(this.powerUpTimer);
      this.powerUpTimer = null;
    }
  }

  private generateRandomPosition(): Position {
    const { mapWidth, mapHeight, playerRadius } = this.gameState.gameSettings;
    return {
      x: Math.random() * (mapWidth - playerRadius * 2),
      y: Math.random() * (mapHeight - playerRadius * 2),
    };
  }

  private generateInitialPowerUps(): void {
    const { maxPowerUps } = this.gameState.gameSettings;
    for (let i = 0; i < maxPowerUps / 2; i++) {
      this.createPowerUp();
    }
  }

  private createPowerUp(): void {
    if (this.gameState.powerUps.length >= this.gameState.gameSettings.maxPowerUps) {
      return;
    }

    const types: PowerUp['type'][] = ['score', 'speed', 'shield'];
    const type = types[Math.floor(Math.random() * types.length)];
    const colors = {
      score: '#FFD700',
      speed: '#00FF00',
      shield: '#0080FF',
    };

    const powerUp: PowerUp = {
      id: uuidv4(),
      position: this.generateRandomPosition(),
      type,
      value: type === 'score' ? 10 : 5,
      color: colors[type],
    };

    this.gameState.powerUps.push(powerUp);
  }

  private checkPowerUpCollisions(player: Player): void {
    const { playerRadius, powerUpRadius } = this.gameState.gameSettings;

    for (let i = this.gameState.powerUps.length - 1; i >= 0; i--) {
      const powerUp = this.gameState.powerUps[i];
      const distance = Math.sqrt(
        Math.pow(player.position.x + playerRadius - (powerUp.position.x + powerUpRadius), 2) +
        Math.pow(player.position.y + playerRadius - (powerUp.position.y + powerUpRadius), 2)
      );

      if (distance < playerRadius + powerUpRadius) {
        // Colisão detectada
        player.score += powerUp.value;
        this.gameState.powerUps.splice(i, 1);
        
        // Gerar novo power-up
        setTimeout(() => this.createPowerUp(), 1000);
      }
    }
  }

  private startGameTimer(): void {
    this.gameTimer = setInterval(() => {
      this.gameState.timeRemaining--;
      
      if (this.gameState.timeRemaining <= 0) {
        this.stopGame();
      }
    }, 1000);
  }

  private startPowerUpGeneration(): void {
    const interval = 1000 / this.gameState.gameSettings.powerUpSpawnRate;
    this.powerUpTimer = setInterval(() => {
      if (this.gameState.gameStarted && !this.gameState.gameEnded) {
        this.createPowerUp();
      }
    }, interval);
  }

  canStartGame(): boolean {
    return !this.gameState.gameStarted && this.gameState.players.length > 0;
  }

  getPlayerCount(): number {
    return this.gameState.players.length;
  }
}
