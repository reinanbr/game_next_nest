#!/bin/bash

# Script para instalar dependências e executar o projeto Cosmic Run

echo "🚀 Instalando dependências do Cosmic Run..."

# Instalar dependências do backend
echo "📦 Instalando dependências do backend..."
cd backend
npm install
cd ..

# Instalar dependências do frontend
echo "📦 Instalando dependências do frontend..."
cd frontend
npm install
cd ..

echo "✅ Instalação concluída!"
echo ""
echo "Para executar o projeto:"
echo "1. Execute o backend: cd backend && npm run start:dev"
echo "2. Execute o frontend: cd frontend && npm run dev"
echo "3. Acesse http://localhost:3000"
