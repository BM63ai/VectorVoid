# Vector Void SDL2 Port

This is a native SDL2 version of Vector Void intended for KNULLI / RG40XX ports.

It does not use Love2D, SDL_image, SDL_mixer, or SDL_ttf. Graphics are drawn as vectors and sounds are synthesized through SDL2 audio, so the only required library is SDL2.

## GitHub build

The repo workflow **Build KNULLI SDL2 Port** builds two packages:

- `VectorVoid-KNULLI-SDL2-arm64.zip`
- `VectorVoid-KNULLI-SDL2-armhf.zip`

Try `arm64` first on RG40XX/KNULLI. If it does not launch, try `armhf`.

## Target install layout

```text
/roms/ports/VectorVoid.sh
/roms/ports/VectorVoid/VectorVoid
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
