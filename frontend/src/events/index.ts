// Eventos Socket.IO - Cliente para Servidor
export const CLIENT_EVENTS = {
  JOIN_GAME: 'join-game',
  PLAYER_MOVEMENT: 'player-movement',
  LEAVE_GAME: 'leave-game',
  START_GAME: 'start-game',
} as const;

// Eventos Socket.IO - Servidor para Cliente
export const SERVER_EVENTS = {
  GAME_STATE_UPDATE: 'game-state-update',
  PLAYER_JOINED: 'player-joined',
  PLAYER_LEFT: 'player-left',
  GAME_STARTED: 'game-started',
  GAME_OVER: 'game-over',
  ERROR: 'error',
  POWER_UP_COLLECTED: 'power-up-collected',
} as const;

// Tipos para os eventos
export type ClientEvents = typeof CLIENT_EVENTS;
export type ServerEvents = typeof SERVER_EVENTS;
