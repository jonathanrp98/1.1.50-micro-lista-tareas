#!/bin/bash

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${BLUE}╔════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║    Lista Tareas - Start MongoDB Only   ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════╝${NC}"

# Verificar si .env existe
if [ ! -f .env ]; then
    echo -e "${YELLOW}⚠ Archivo .env no encontrado${NC}"
    echo -e "${YELLOW}Creando .env desde .env.example...${NC}"
    cp .env.example .env
    echo -e "${GREEN}✓ .env creado${NC}"
fi

echo -e "${BLUE}📦 Levantando MongoDB...${NC}"
docker-compose up -d mongodb

echo -e "${GREEN}✓ MongoDB levantado${NC}"
echo -e "${BLUE}🗄️  Accede a MongoDB en: mongodb://root:dev_password@localhost:27017${NC}"
echo -e "${BLUE}\nAhora ejecuta en otro terminal:${NC}"
echo -e "${YELLOW}cd lista-tareas && npm run dev${NC}"
