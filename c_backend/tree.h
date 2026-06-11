#ifndef TREE_H
#define TREE_H

#include <stdint.h>
#include <stdbool.h>

typedef struct HuffNode {
    uint8_t data;
    uint64_t freq;
    struct HuffNode *left, *right;
} HuffNode;

typedef struct {
    uint8_t bits[256];
    int length;
} Code;

HuffNode* new_node(uint8_t data, uint64_t freq);
HuffNode* build_huffman_tree(uint64_t freqs[256]);
void generate_codes(HuffNode *root, Code codes[256]);
void free_tree(HuffNode *root);

#endif
