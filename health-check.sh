#!/bin/bash

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}╔════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║    Lista Tareas - Health Check        ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════╝${NC}"

# Check Docker
if ! command -v docker &> /dev/null; then
    echo -e "${RED}✗ Docker no está instalado${NC}"
    exit 1
fi

echo -e "${BLUE}\n📊 Estado de los contenedores:${NC}"
docker-compose ps

echo -e "\n${BLUE}🔍 Verificando servicios...${NC}"

# Check lista-tareas
if docker ps | grep -q "lista-tareas"; then
    if curl -s http://localhost:3000 > /dev/null 2>&1; then
        echo -e "${GREEN}✓ lista-tareas: OK${NC} (http://localhost:3000)"
    else
        echo -e "${YELLOW}⚠ lista-tareas: Sin respuesta HTTP${NC}"
    fi
else
    echo -e "${RED}✗ lista-tareas: NO CORRIENDO${NC}"
fi

# Check MongoDB
if docker ps | grep -q "lista-tareas-mongodb"; then
    if docker exec lista-tareas-mongodb mongosh --eval "db.adminCommand('ping')" > /dev/null 2>&1; then
        echo -e "${GREEN}✓ mongodb: OK${NC} (mongodb://localhost:27017)"
    else
        echo -e "${YELLOW}⚠ mongodb: Sin respuesta${NC}"
    fi
else
    echo -e "${RED}✗ mongodb: NO CORRIENDO${NC}"
fi

echo -e "\n${BLUE}📝 Logs recientes:${NC}"
echo -e "${YELLOW}lista-tareas:${NC}"
docker-compose logs --tail=5 lista-tareas 2>/dev/null | tail -3

echo -e "\n${YELLOW}mongodb:${NC}"
docker-compose logs --tail=5 mongodb 2>/dev/null | tail -3

echo -e "\n${GREEN}✓ Health check completado${NC}"
