#!/bin/bash
# Publica a página de download do QMO TAF em https://qmo.com.br/app-taf/ (rodar como root).
# Uso: bash publicar.sh [arquivo.apk | link do EAS]   (o APK é opcional)
#   bash publicar.sh /root/qmo-taf-1.3.0-12.apk
#   bash publicar.sh https://expo.dev/artifacts/eas/XXXX.apk
# O endereço antigo (fsadesigners.com.br/readytaf/) redireciona para o novo.
set -euo pipefail

ORIGEM="$(cd "$(dirname "$0")" && pwd)"
DESTINO=/var/www/qmo/site/app-taf
ANTIGO=/var/www/fsa-designer/readytaf

mkdir -p "$DESTINO"
cp "$ORIGEM/index.php" "$ORIGEM/baixar.php" "$ORIGEM/contador.php" "$ORIGEM/icone.png" "$ORIGEM/.htaccess" "$DESTINO/"

# Mudança de endereço (uma vez): leva o contador e o APK que estavam na página antiga
if [ -d "$ANTIGO" ] && [ ! -f "$ANTIGO/.mudou" ]; then
  [ -f "$DESTINO/downloads.txt" ] || cp "$ANTIGO/downloads.txt" "$DESTINO/downloads.txt" 2>/dev/null || true
  if [ ! -f "$DESTINO/qmo-taf.apk" ] && [ -f "$ANTIGO/readytaf.apk" ]; then mv "$ANTIGO/readytaf.apk" "$DESTINO/qmo-taf.apk"; fi
  rm -f "$ANTIGO"/*.php "$ANTIGO"/*.apk "$ANTIGO/icone.png"
  cat > "$ANTIGO/.htaccess" <<'HT'
# A página do ReadyTAF virou QMO TAF: tudo vai para https://qmo.com.br/app-taf/
RedirectMatch 301 ^/readytaf/readytaf\.apk$ https://qmo.com.br/app-taf/baixar.php
RedirectMatch 301 ^/readytaf/(.*)$ https://qmo.com.br/app-taf/$1
HT
  date > "$ANTIGO/.mudou"
  chown -R www-data:www-data "$ANTIGO"
fi

if [ $# -ge 1 ]; then
  NOVO="$DESTINO/qmo-taf.apk.novo"
  if [[ "$1" =~ ^https:// ]]; then
    echo "Baixando o APK..."
    curl -fsSL --retry 3 -m 900 -o "$NOVO" "$1"
  else
    cp "$1" "$NOVO"
  fi
  # Confere se é mesmo um APK antes de trocar (lista numa variável: "unzip | grep -q" falha com pipefail).
  LISTA=$(unzip -Z1 "$NOVO" 2>/dev/null || true)
  if [ "$(head -c 2 "$NOVO")" != "PK" ] || ! grep -qx 'AndroidManifest.xml' <<< "$LISTA"; then
    rm -f "$NOVO"
    echo "Falhou: o arquivo não é um APK. Nada foi trocado."
    exit 1
  fi
  mv "$NOVO" "$DESTINO/qmo-taf.apk"   # troca de uma vez: ninguém baixa pela metade
fi
[ -f "$DESTINO/downloads.txt" ] || echo 0 > "$DESTINO/downloads.txt"   # o total nunca é apagado
# Versão do APK publicado: o app e o login avisam quem está com uma versão mais velha.
if [ -f "$DESTINO/qmo-taf.apk" ]; then
  VERSAO=$(unzip -p "$DESTINO/qmo-taf.apk" assets/app.config 2>/dev/null | grep -o '"version":"[0-9.]*"' | head -1 | cut -d'"' -f4 || true)
  if [ -n "$VERSAO" ]; then echo "$VERSAO" > "$DESTINO/versao.txt"; fi
fi
chown -R www-data:www-data "$DESTINO"

sleep 1
echo "Página:       $(curl -s -o /dev/null -w '%{http_code}' -m 10 https://qmo.com.br/app-taf/) (tem que ser 200)"
echo "Privacidade:  $(curl -s -o /dev/null -w '%{http_code}' -m 10 https://qmo.com.br/app-taf/privacidade) (tem que ser 200)"
echo "Antigo:       $(curl -s -o /dev/null -w '%{http_code} -> %{redirect_url}' -m 10 https://fsadesigners.com.br/readytaf/)"
echo "Downloads:    $(cat "$DESTINO/downloads.txt")"
echo "Versão:       $(cat "$DESTINO/versao.txt" 2>/dev/null || echo '?')  (API: $(curl -s -m 10 https://fsadesigners.com.br/readytaf-api/versao))"
if [ -f "$DESTINO/qmo-taf.apk" ]; then
  echo "APK:          $(du -h "$DESTINO/qmo-taf.apk" | cut -f1)"
else
  echo "APK:          ainda não enviado (a página mostra 'em breve')"
fi
