#include "freq.h"

void build_freq_table(FILE *in, uint64_t freqs[256]) {
    for (int i = 0; i < 256; i++) {
        freqs[i] = 0;
    }
    int c;
    while ((c = fgetc(in)) != EOF) {
        freqs[c]++;
    }
}
