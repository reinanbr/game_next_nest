# Cosmic Run - Jogo 2D Multiplayer

Um jogo 2D multiplayer simples onde jogadores controlam naves em um campo estelar infinito e competem para coletar power-ups antes que o tempo acabe.

## Tecnologias

- **Frontend**: Next.js + TypeScript
- **Backend**: Nest.js + TypeScript  
- **Comunicação**: Socket.IO
- **Canvas**: HTML5 Canvas para renderização 2D

## Estrutura do Projeto

```
game_next_nest/
├── frontend/          # Aplicação Next.js
├── backend/           # API Nest.js
├── shared/            # Tipos TypeScript compartilhados
└── README.md
```

## Como Executar

### Backend
```bash
cd backend
npm install
npm run start:dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Mecânica do Jogo

- Jogadores controlam naves usando as setas do teclado
- Coletam power-ups espalhados pelo mapa
- Competem para obter a maior pontuação antes do tempo acabar
- Comunicação em tempo real via Socket.IO

## Arquitetura

### Frontend (Next.js)
- `/` - Tela de login
- `/game` - Tela do jogo com canvas 2D

### Backend (Nest.js)
- **GameModule**: Módulo principal do jogo
- **GameGateway**: WebSocket gateway para Socket.IO
- **GameService**: Lógica principal do jogo
