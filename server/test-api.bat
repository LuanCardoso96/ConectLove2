@echo off
REM Script de teste para ConectLove API (Windows)
REM Execute este script para testar todos os endpoints

set API_BASE=http://localhost:3001
set USER_ID=1

echo 🚀 Testando ConectLove API...
echo ================================

REM Teste 1: Health Check básico
echo 1. Testando Health Check básico...
curl -s "%API_BASE%/health"
echo.

REM Teste 2: Health Check do banco
echo 2. Testando Health Check do banco...
curl -s "%API_BASE%/health/db"
echo.

REM Teste 3: Buscar perfis
echo 3. Testando busca de perfis...
curl -s -H "x-user-id: %USER_ID%" "%API_BASE%/api/users/profiles?limit=5"
echo.

REM Teste 4: Criar like
echo 4. Testando criação de like...
curl -s -X POST "%API_BASE%/api/likes" -H "Content-Type: application/json" -H "x-user-id: %USER_ID%" -d "{\"targetUserId\": \"2\", \"action\": \"like\"}"
echo.

REM Teste 5: Criar pass
echo 5. Testando criação de pass...
curl -s -X POST "%API_BASE%/api/likes" -H "Content-Type: application/json" -H "x-user-id: %USER_ID%" -d "{\"targetUserId\": \"3\", \"action\": \"pass\"}"
echo.

REM Teste 6: Listar likes
echo 6. Testando listagem de likes...
curl -s -H "x-user-id: %USER_ID%" "%API_BASE%/api/likes?type=sent"
echo.

REM Teste 7: Listar matches
echo 7. Testando listagem de matches...
curl -s -H "x-user-id: %USER_ID%" "%API_BASE%/api/matches"
echo.

REM Teste 8: Listar chats
echo 8. Testando listagem de chats...
curl -s -H "x-user-id: %USER_ID%" "%API_BASE%/api/chats"
echo.

echo ✅ Testes concluídos!
echo ================================
echo Se todos os testes passaram, sua API está funcionando corretamente!
echo.
echo 📱 Próximo passo: Teste no app React Native
echo    - Verifique o indicador de status (🟢 Online / 🔴 Offline)
echo    - Teste os botões de ação (✕, ⭐, ❤️)
echo    - Verifique se os likes aparecem no banco de dados

pause
