#include "encode.h"
#include "freq.h"
#include "tree.h"
#include "bitio.h"
#include <string.h>

int encode_file(const char *in_path, const char *out_path) {
    FILE *in = fopen(in_path, "rb");
    if (!in) return 0;

    fseek(in, 0, SEEK_END);
    uint64_t file_size = ftell(in);
    fseek(in, 0, SEEK_SET);

    uint64_t freqs[256];
    build_freq_table(in, freqs);
    
    HuffNode *root = build_huffman_tree(freqs);
    Code codes[256];
    generate_codes(root, codes);

    uint64_t total_bits = 0;
    for (int i = 0; i < 256; i++) {
        total_bits += codes[i].length * freqs[i];
    }
    uint8_t padding_bits = (8 - (total_bits % 8)) % 8;

    FILE *out = fopen(out_path, "wb");
    if (!out) {
        fclose(in);
        free_tree(root);
        return 0;
    }

    // Write header
    fwrite("HUF\0", 1, 4, out);
    fwrite(&file_size, sizeof(uint64_t), 1, out);
    fwrite(freqs, sizeof(uint64_t), 256, out);
    fwrite(&padding_bits, sizeof(uint8_t), 1, out);

    // Rewind input
    fseek(in, 0, SEEK_SET);

    BitWriter bw;
    init_bit_writer(&bw, out);

    int c;
    while ((c = fgetc(in)) != EOF) {
        for (int i = 0; i < codes[c].length; i++) {
            write_bit(&bw, codes[c].bits[i]);
        }
    }
    
    uint8_t actual_padding;
    flush_bit_writer(&bw, &actual_padding);

    fclose(in);
    fclose(out);
    free_tree(root);
    return 1;
}
