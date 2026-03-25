#!/bin/zsh
set -euo pipefail

cd /Users/kevin/Documents/Playground/EstateRank
mkdir -p assets

if [[ -x "/opt/homebrew/bin/ffmpeg" ]]; then
  FFMPEG="/opt/homebrew/bin/ffmpeg"
elif [[ -x "/usr/local/bin/ffmpeg" ]]; then
  FFMPEG="/usr/local/bin/ffmpeg"
elif command -v ffmpeg >/dev/null 2>&1; then
  FFMPEG="$(command -v ffmpeg)"
else
  echo "ffmpeg not found. Install with: brew install ffmpeg"
  exit 1
fi

"$FFMPEG" -y \
  -f lavfi -i "testsrc2=s=1920x1080:r=30:d=60" \
  -f lavfi -i "sine=frequency=220:duration=60" \
  -vf "hue=H=2*t,eq=saturation=1.35:contrast=1.15:brightness=0.02" \
  -af "volume=0.05" \
  -c:v libx264 -pix_fmt yuv420p -r 30 -t 60 \
  -c:a aac -b:a 128k \
  assets/estaterank-intro.mp4

echo "Created: /Users/kevin/Documents/Playground/EstateRank/assets/estaterank-intro.mp4"
