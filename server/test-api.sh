#!/bin/bash

# Script de teste para ConectLove API
# Execute este script para testar todos os endpoints

API_BASE="http://localhost:3001"
USER_ID="1"

echo "🚀 Testando ConectLove API..."
echo "================================"

# Teste 1: Health Check básico
echo "1. Testando Health Check básico..."
curl -s "$API_BASE/health" | jq '.' || echo "❌ Health check falhou"
echo ""

# Teste 2: Health Check do banco
echo "2. Testando Health Check do banco..."
curl -s "$API_BASE/health/db" | jq '.' || echo "❌ Health check do banco falhou"
echo ""

# Teste 3: Buscar perfis
echo "3. Testando busca de perfis..."
curl -s -H "x-user-id: $USER_ID" "$API_BASE/api/users/profiles?limit=5" | jq '.' || echo "❌ Busca de perfis falhou"
echo ""

# Teste 4: Criar like
echo "4. Testando criação de like..."
LIKE_RESPONSE=$(curl -s -X POST "$API_BASE/api/likes" \
  -H "Content-Type: application/json" \
  -H "x-user-id: $USER_ID" \
  -d '{"targetUserId": "2", "action": "like"}')
echo "$LIKE_RESPONSE" | jq '.' || echo "❌ Criação de like falhou"
echo ""

# Teste 5: Criar pass
echo "5. Testando criação de pass..."
PASS_RESPONSE=$(curl -s -X POST "$API_BASE/api/likes" \
  -H "Content-Type: application/json" \
  -H "x-user-id: $USER_ID" \
  -d '{"targetUserId": "3", "action": "pass"}')
echo "$PASS_RESPONSE" | jq '.' || echo "❌ Criação de pass falhou"
echo ""

# Teste 6: Listar likes
echo "6. Testando listagem de likes..."
curl -s -H "x-user-id: $USER_ID" "$API_BASE/api/likes?type=sent" | jq '.' || echo "❌ Listagem de likes falhou"
echo ""

# Teste 7: Listar matches
echo "7. Testando listagem de matches..."
curl -s -H "x-user-id: $USER_ID" "$API_BASE/api/matches" | jq '.' || echo "❌ Listagem de matches falhou"
echo ""

# Teste 8: Listar chats
echo "8. Testando listagem de chats..."
curl -s -H "x-user-id: $USER_ID" "$API_BASE/api/chats" | jq '.' || echo "❌ Listagem de chats falhou"
echo ""

echo "✅ Testes concluídos!"
echo "================================"
echo "Se todos os testes passaram, sua API está funcionando corretamente!"
echo ""
echo "📱 Próximo passo: Teste no app React Native"
echo "   - Verifique o indicador de status (🟢 Online / 🔴 Offline)"
echo "   - Teste os botões de ação (✕, ⭐, ❤️)"
echo "   - Verifique se os likes aparecem no banco de dados"
