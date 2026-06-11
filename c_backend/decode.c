#include "decode.h"
#include "tree.h"
#include "bitio.h"
#include <string.h>

int decode_file(const char *in_path, const char *out_path) {
    FILE *in = fopen(in_path, "rb");
    if (!in) return 0;

    char magic[4];
    if (fread(magic, 1, 4, in) != 4 || memcmp(magic, "HUF\0", 4) != 0) {
        fclose(in);
        return 0;
    }

    uint64_t file_size;
    if (fread(&file_size, sizeof(uint64_t), 1, in) != 1) {
        fclose(in);
        return 0;
    }

    uint64_t freqs[256];
    if (fread(freqs, sizeof(uint64_t), 256, in) != 256) {
        fclose(in);
        return 0;
    }

    uint8_t padding_bits;
    if (fread(&padding_bits, sizeof(uint8_t), 1, in) != 1) {
        fclose(in);
        return 0;
    }

    FILE *out = fopen(out_path, "wb");
    if (!out) {
        fclose(in);
        return 0;
    }

    if (file_size == 0) {
        fclose(in);
        fclose(out);
        return 1;
    }

    HuffNode *root = build_huffman_tree(freqs);
    if (!root) {
        fclose(in);
        fclose(out);
        return 0;
    }

    BitReader br;
    init_bit_reader(&br, in);

    uint64_t bytes_written = 0;
    HuffNode *current = root;

    if (!root->left && !root->right) {
        for (uint64_t i = 0; i < file_size; i++) {
            fputc(root->data, out);
        }
        bytes_written = file_size;
    }

    while (bytes_written < file_size) {
        int bit = read_bit(&br);
        if (bit == EOF) break;

        if (bit == 0) current = current->left;
        else current = current->right;

        if (!current->left && !current->right) {
            fputc(current->data, out);
            bytes_written++;
            current = root;
        }
    }

    fclose(in);
    fclose(out);
    free_tree(root);
    return bytes_written == file_size;
}
