# Vector Void SDL2 Port

This is a native SDL2 version of Vector Void intended for KNULLI / RG40XX ports.

This full build uses SDL2, SDL2_image, and SDL2_mixer so it can show the real PNG logo and play the OGG sound effects from the browser version. It keeps synthesized audio fallbacks in code, but the packaged build expects the SDL image/mixer runtime libraries to exist on KNULLI.

## GitHub build

The repo workflow **Build KNULLI SDL2 Port** builds one package:

- `VectorVoid-KNULLI-SDL2-arm64-full.zip`

Use only the `arm64-full` package on RG40XX/KNULLI. The old `armhf` build was removed because it hung the handheld.

## Target install layout

```text
/roms/ports/VectorVoid.sh
/roms/ports/VectorVoid/VectorVoid
/roms/ports/VectorVoid/assets/
/roms/ports/VectorVoid/data/
```

`VectorVoid` must be compiled for the RG40XX/KNULLI Linux ARM environment. The GitHub Actions artifacts include that executable.

## Manual build on the handheld or compatible toolchain

```sh
cd /roms/ports/VectorVoid
make
chmod +x VectorVoid
chmod +x ../VectorVoid.sh
```

Then launch **VectorVoid** from Ports.

## Controls

- D-pad / left stick: rotate
- B: fire / confirm high score
- A: thrust / delete high-score letter
- Y: shield
- X: hyperspace
- Select: change difficulty on menu
- Start: start / pause

Keyboard fallback:

- Left/right: rotate
- W: thrust
- Space: fire/start
- X: shield
- Down/right Ctrl: hyperspace
- C: start level 15 test
- H: reset high scores
- E/Escape: menu

## Notes

High scores save to `VectorVoid/data/highscores.dat`.
