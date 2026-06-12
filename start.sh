#!/bin/bash

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${BLUE}╔════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║       Lista Tareas - Docker Start      ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════╝${NC}"

# Verificar si .env existe
if [ ! -f .env ]; then
    echo -e "${YELLOW}⚠ Archivo .env no encontrado${NC}"
    echo -e "${YELLOW}Creando .env desde .env.example...${NC}"
    cp .env.example .env
    echo -e "${GREEN}✓ .env creado${NC}"
fi

# Verificar si Docker está instalado
if ! command -v docker &> /dev/null; then
    echo -e "${RED}✗ Docker no está instalado${NC}"
    exit 1
fi

echo -e "${BLUE}📦 Levantando servicios...${NC}"
docker-compose up --build

echo -e "${GREEN}✓ Servicios levantados${NC}"
echo -e "${BLUE}🚀 Accede a la aplicación en: http://localhost:3000${NC}"
