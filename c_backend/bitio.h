#ifndef BITIO_H
#define BITIO_H

#include <stdio.h>
#include <stdint.h>

typedef struct {
    FILE *file;
    uint8_t buffer;
    int count;
} BitWriter;

typedef struct {
    FILE *file;
    uint8_t buffer;
    int count;
} BitReader;

void init_bit_writer(BitWriter *bw, FILE *f);
void write_bit(BitWriter *bw, int bit);
void flush_bit_writer(BitWriter *bw, uint8_t *padding_bits);

void init_bit_reader(BitReader *br, FILE *f);
int read_bit(BitReader *br);

#endif
