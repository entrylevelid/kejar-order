#!/bin/bash
# cek.sh <skrip> <gambar...> : jalankan Blender, jejerkan hasil render ke sementara/. Alamat Blender: BLENDER=/jalan/ke/blender
mkdir -p "$(dirname "$0")/sementara"; "${BLENDER:-blender}" -b -P "$1" -- $2 2>&1 | grep -vE "INFO|^Fra|^Blender|^Saved|^Time|^$" | tail -40
