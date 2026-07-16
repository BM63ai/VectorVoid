CC ?= gcc
CFLAGS ?= -O2 -Wall -Wextra
SDL_CFLAGS ?= $(shell pkg-config --cflags sdl2 SDL2_image SDL2_mixer)
SDL_LIBS ?= $(shell pkg-config --libs sdl2 SDL2_image SDL2_mixer)

TARGET = VectorVoid
SRC = src/main.c

all: $(TARGET)

$(TARGET): $(SRC)
	$(CC) $(CFLAGS) $(SDL_CFLAGS) -o $(TARGET) $(SRC) $(SDL_LIBS) -lm

clean:
	rm -f $(TARGET)
