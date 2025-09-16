#!/bin/bash

# Script para executar o backend e frontend em paralelo

echo "🚀 Iniciando Cosmic Run..."

# Função para executar o backend
run_backend() {
    echo "🔧 Iniciando backend..."
    cd backend
    npx ts-node src/main.ts
}

# Função para executar o frontend
run_frontend() {
    echo "🎮 Iniciando frontend..."
    cd frontend
    npm run dev
}

# Executar em paralelo
run_backend &
BACKEND_PID=$!

sleep 5

run_frontend &
FRONTEND_PID=$!

echo "✅ Cosmic Run está rodando!"
echo "🎮 Frontend: http://localhost:3000"
echo "🔧 Backend: http://localhost:3001"
echo ""
echo "Pressione Ctrl+C para parar todos os serviços"

# Aguardar os processos
wait $BACKEND_PID $FRONTEND_PID
