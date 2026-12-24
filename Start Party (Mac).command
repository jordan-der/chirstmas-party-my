#!/bin/bash
cd "$(dirname "$0")" || exit 1
V=v26.15.1
if [ "$(uname -m)" = arm64 ]; then A=darwin-arm64; H=61736b6519adcc3142aba5a7cffe0763cd750f96b58a27ea4c95f109d9fe6515
else A=darwin-x64; H=e03baed9ebdf74d98987bff133984d3546458ace517fe6669c6e995ff0c61a32; fi
NODE=".runtime/node-$V-$A/bin/node"
if [ ! -x "$NODE" ]; then
  echo "First time only: downloading what the game needs, about 50 MB."
  mkdir -p .runtime
  T=.runtime/download.tmp
  if ! curl -fL --retry 3 -o "$T" "https://nodejs.org/dist/$V/node-$V-$A.tar.gz" || ! echo "$H  $T" | shasum -a 256 -c - >/dev/null || ! tar -xzf "$T" -C .runtime; then
    rm -f "$T"; echo "The download did not finish. Check the internet connection and open this file again."; read -r -p "Press Enter to close."; exit 1
  fi
  rm -f "$T"
fi
"$NODE" laptop/party.mjs
read -r -p "The party has stopped. Scores are saved in the party-data folder. Press Enter to close."
