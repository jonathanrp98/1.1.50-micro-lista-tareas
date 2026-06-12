#!/bin/bash

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${BLUE}╔════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║      Lista Tareas - Docker Stop       ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════╝${NC}"

echo -e "${BLUE}🛑 Deteniendo servicios...${NC}"
docker-compose down

echo -e "${GREEN}✓ Servicios detenidos${NC}"
