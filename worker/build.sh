#!/bin/sh
# Compiles the site to WebAssembly. Needs `brew install llvm lld` on a Mac.
set -eu
cd "$(dirname "$0")/.."
PATH="$HOME/.blood/bin:$PATH"
if command -v brew >/dev/null; then
  export BLOOD_CC="${BLOOD_CC:-$(brew --prefix llvm)/bin/clang}"
  export BLOOD_WASM_LD="${BLOOD_WASM_LD:-$(brew --prefix lld)/bin/wasm-ld}"
fi
blood build bloodapps --target wasm32-unknown-unknown --emit cdylib -o worker/bloodapps.wasm
