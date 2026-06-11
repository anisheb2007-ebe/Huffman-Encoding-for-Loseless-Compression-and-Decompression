#ifndef HEAP_H
#define HEAP_H

#include <stdint.h>
#include "tree.h"

typedef struct {
    HuffNode **array;
    int size;
    int capacity;
} MinHeap;

MinHeap* create_heap(int capacity);
void swap_node(HuffNode **a, HuffNode **b);
void min_heapify(MinHeap *heap, int idx);
int is_size_one(MinHeap *heap);
HuffNode* extract_min(MinHeap *heap);
void insert_min_heap(MinHeap *heap, HuffNode *node);
void free_heap(MinHeap *heap);

#endif
