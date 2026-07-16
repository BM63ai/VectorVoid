#!/bin/sh
# KNULLI / PortMaster launcher for the native SDL2 build.

GAMEDIR="$(dirname "$0")/VectorVoid"
cd "$GAMEDIR" || exit 1

if [ ! -x "./VectorVoid" ]; then
  echo "VectorVoid executable is missing. Build it on the RG40XX/KNULLI first."
  sleep 5
  exit 1
fi

export SDL_GAMECONTROLLERCONFIG_FILE="$GAMEDIR/gamecontrollerdb.txt"
export SDL_AUDIODRIVER=${SDL_AUDIODRIVER:-alsa}

exec ./VectorVoid
