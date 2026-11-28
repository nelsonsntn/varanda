#!/bin/sh
# Muda a versão do cache, para que os celulares recebam a nova versão do app.
set -e
cd "$(dirname "$0")"
v=$(date +%Y%m%d-%H%M%S)
sed -i "s/^const VERSAO=.*/const VERSAO=\"varanda-$v\";/" sw.js
echo "Pasta preparada (versão $v)."
