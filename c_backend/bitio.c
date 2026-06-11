#include "bitio.h"

void init_bit_writer(BitWriter *bw, FILE *f) {
    bw->file = f;
    bw->buffer = 0;
    bw->count = 0;
}

void write_bit(BitWriter *bw, int bit) {
    bw->buffer = (bw->buffer << 1) | (bit & 1);
    bw->count++;
    if (bw->count == 8) {
        fputc(bw->buffer, bw->file);
        bw->buffer = 0;
        bw->count = 0;
    }
}

void flush_bit_writer(BitWriter *bw, uint8_t *padding_bits) {
    if (bw->count > 0) {
        *padding_bits = 8 - bw->count;
        bw->buffer = bw->buffer << (8 - bw->count);
        fputc(bw->buffer, bw->file);
        bw->buffer = 0;
        bw->count = 0;
    } else {
        *padding_bits = 0;
    }
}

void init_bit_reader(BitReader *br, FILE *f) {
    br->file = f;
    br->buffer = 0;
    br->count = 0;
}

int read_bit(BitReader *br) {
    if (br->count == 0) {
        int c = fgetc(br->file);
        if (c == EOF) return EOF;
        br->buffer = (uint8_t)c;
        br->count = 8;
    }
    int bit = (br->buffer >> 7) & 1;
    br->buffer <<= 1;
    br->count--;
    return bit;
}
