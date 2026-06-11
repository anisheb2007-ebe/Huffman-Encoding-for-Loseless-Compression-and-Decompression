#ifndef FREQ_H
#define FREQ_H

#include <stdint.h>
#include <stdio.h>

void build_freq_table(FILE *in, uint64_t freqs[256]);

#endif
