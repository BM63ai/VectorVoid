CC ?= gcc
CFLAGS ?= -O2 -Wall -Wextra
SDL_CFLAGS ?= $(shell sdl2-config --cflags)
SDL_LIBS ?= $(shell sdl2-config --libs)

TARGET = VectorVoid
SRC = src/main.c

all: $(TARGET)

$(TARGET): $(SRC)
	$(CC) $(CFLAGS) $(SDL_CFLAGS) -o $(TARGET) $(SRC) $(SDL_LIBS) -lm

clean:
	rm -f $(TARGET)
