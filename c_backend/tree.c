#include "tree.h"
#include "heap.h"
#include <stdlib.h>

HuffNode* new_node(uint8_t data, uint64_t freq) {
    HuffNode *node = (HuffNode*)malloc(sizeof(HuffNode));
    node->data = data;
    node->freq = freq;
    node->left = node->right = NULL;
    return node;
}

HuffNode* build_huffman_tree(uint64_t freqs[256]) {
    MinHeap *heap = create_heap(256);
    for (int i = 0; i < 256; i++) {
        if (freqs[i] > 0) {
            insert_min_heap(heap, new_node(i, freqs[i]));
        }
    }
    
    if (heap->size == 1) {
        HuffNode *left = extract_min(heap);
        HuffNode *root = new_node(0, left->freq);
        root->left = left;
        insert_min_heap(heap, root);
    }
    
    if (heap->size == 0) {
        free_heap(heap);
        return NULL;
    }

    while (!is_size_one(heap)) {
        HuffNode *left = extract_min(heap);
        HuffNode *right = extract_min(heap);
        HuffNode *top = new_node(0, left->freq + right->freq);
        top->left = left;
        top->right = right;
        insert_min_heap(heap, top);
    }

    HuffNode *root = extract_min(heap);
    free_heap(heap);
    return root;
}

static void generate_codes_recursive(HuffNode *root, uint8_t arr[], int top, Code codes[256]) {
    if (root->left) {
        arr[top] = 0;
        generate_codes_recursive(root->left, arr, top + 1, codes);
    }
    if (root->right) {
        arr[top] = 1;
        generate_codes_recursive(root->right, arr, top + 1, codes);
    }
    if (!(root->left) && !(root->right)) {
        for (int i = 0; i < top; i++) {
            codes[root->data].bits[i] = arr[i];
        }
        codes[root->data].length = top;
    }
}

void generate_codes(HuffNode *root, Code codes[256]) {
    for (int i = 0; i < 256; i++) codes[i].length = 0;
    if (!root) return;
    uint8_t arr[256];
    generate_codes_recursive(root, arr, 0, codes);
}

void free_tree(HuffNode *root) {
    if (!root) return;
    free_tree(root->left);
    free_tree(root->right);
    free(root);
}
