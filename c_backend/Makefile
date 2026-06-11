CC = gcc
CFLAGS = -Wall -O2

all: huffman

huffman: main.o freq.o heap.o tree.o bitio.o encode.o decode.o
	$(CC) $(CFLAGS) -o huffman main.o freq.o heap.o tree.o bitio.o encode.o decode.o

%.o: %.c
	$(CC) $(CFLAGS) -c $< -o $@

clean:
	rm -f *.o huffman huffman.exe
