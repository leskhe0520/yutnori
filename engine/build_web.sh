#!/bin/sh
cd "$(dirname "$0")" && clang --target=wasm32 -O3 -nostdlib -fno-builtin-memset -Wl,--no-entry -Wl,--export=throw_ -Wl,--export=fr -Wl,--export=hi -Wl,--export=nfr -Wl,--export=nhi -Wl,-z,stack-size=65536 -ffp-contract=off -o throw.wasm throw.c
