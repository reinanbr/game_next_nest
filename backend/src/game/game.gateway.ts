import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { GameService } from './game.service';
import {
  JoinGameData,
  PlayerMovementData,
  GameState,
} from '../../../shared/types';
import { CLIENT_EVENTS, SERVER_EVENTS } from '../../../shared/events';

@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  },
})
export class GameGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  constructor(private readonly gameService: GameService) {}

  handleConnection(client: Socket) {
    console.log(`Cliente conectado: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`Cliente desconectado: ${client.id}`);
    this.gameService.removePlayer(client.id);
    this.broadcastGameState();
  }

  @SubscribeMessage(CLIENT_EVENTS.JOIN_GAME)
  handleJoinGame(
    @MessageBody() data: JoinGameData,
    @ConnectedSocket() client: Socket,
  ) {
    try {
      const player = this.gameService.addPlayer(client.id, data.playerName);
      
      // Notificar todos os jogadores
      this.server.emit(SERVER_EVENTS.PLAYER_JOINED, player);
      
      // Enviar estado atual do jogo para o novo jogador
      client.emit(SERVER_EVENTS.GAME_STATE_UPDATE, this.gameService.getGameState());
      
      // Atualizar estado para todos
      this.broadcastGameState();
      
      console.log(`Jogador ${data.playerName} entrou no jogo`);
    } catch (error) {
      client.emit(SERVER_EVENTS.ERROR, { message: 'Erro ao entrar no jogo' });
    }
  }

  @SubscribeMessage(CLIENT_EVENTS.PLAYER_MOVEMENT)
  handlePlayerMovement(
    @MessageBody() data: PlayerMovementData,
    @ConnectedSocket() client: Socket,
  ) {
    this.gameService.updatePlayerPosition(client.id, data.direction);
    this.broadcastGameState();
  }

  @SubscribeMessage(CLIENT_EVENTS.START_GAME)
  handleStartGame(@ConnectedSocket() client: Socket) {
    if (this.gameService.canStartGame()) {
      this.gameService.startGame();
      this.server.emit(SERVER_EVENTS.GAME_STARTED);
      this.broadcastGameState();
      
      // Configurar timer para verificar fim do jogo
      this.setupGameEndTimer();
      
      console.log('Jogo iniciado!');
    } else {
      client.emit(SERVER_EVENTS.ERROR, { 
        message: 'Não é possível iniciar o jogo agora' 
      });
    }
  }

  @SubscribeMessage(CLIENT_EVENTS.LEAVE_GAME)
  handleLeaveGame(@ConnectedSocket() client: Socket) {
    this.gameService.removePlayer(client.id);
    this.server.emit(SERVER_EVENTS.PLAYER_LEFT, { playerId: client.id });
    this.broadcastGameState();
    console.log(`Jogador ${client.id} saiu do jogo`);
  }

  private broadcastGameState() {
    const gameState = this.gameService.getGameState();
    this.server.emit(SERVER_EVENTS.GAME_STATE_UPDATE, gameState);
  }

  private setupGameEndTimer() {
    const gameState = this.gameService.getGameState();
    
    const checkGameEnd = () => {
      const currentState = this.gameService.getGameState();
      
      if (currentState.gameEnded) {
        this.server.emit(SERVER_EVENTS.GAME_OVER, {
          winner: currentState.winner,
          finalScores: currentState.players.map(p => ({
            name: p.name,
            score: p.score,
          })),
        });
        console.log('Jogo finalizado!');
        return;
      }
      
      if (currentState.gameStarted) {
        setTimeout(checkGameEnd, 1000);
      }
    };
    
    setTimeout(checkGameEnd, 1000);
  }
}
