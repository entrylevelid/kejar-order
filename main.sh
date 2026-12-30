#!/bin/bash
# Buka game Kejar Order di komputer ini. Profil Chrome sendiri karena Chrome utama
# akselerasi grafisnya dimatikan, jadi WebGL tidak ada di sana.
exec google-chrome-stable --user-data-dir="$HOME/.local/share/kejar-order-chrome" --no-first-run \
  --no-default-browser-check --password-store=basic --disable-extensions --disable-sync \
  --ignore-gpu-blocklist --window-size=1100,700 --app=http://localhost:8099/
