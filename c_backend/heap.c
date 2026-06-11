#include "heap.h"
#include <stdlib.h>

MinHeap* create_heap(int capacity) {
    MinHeap *heap = (MinHeap*)malloc(sizeof(MinHeap));
    heap->size = 0;
    heap->capacity = capacity;
    heap->array = (HuffNode**)malloc(capacity * sizeof(HuffNode*));
    return heap;
}

void swap_node(HuffNode **a, HuffNode **b) {
    HuffNode *t = *a;
    *a = *b;
    *b = t;
}

void min_heapify(MinHeap *heap, int idx) {
    int smallest = idx;
    int left = 2 * idx + 1;
    int right = 2 * idx + 2;

    if (left < heap->size && heap->array[left]->freq < heap->array[smallest]->freq)
        smallest = left;
    if (right < heap->size && heap->array[right]->freq < heap->array[smallest]->freq)
        smallest = right;

    if (smallest != idx) {
        swap_node(&heap->array[smallest], &heap->array[idx]);
        min_heapify(heap, smallest);
    }
}

int is_size_one(MinHeap *heap) {
    return (heap->size == 1);
}

HuffNode* extract_min(MinHeap *heap) {
    HuffNode *temp = heap->array[0];
    heap->array[0] = heap->array[heap->size - 1];
    heap->size--;
    min_heapify(heap, 0);
    return temp;
}

void insert_min_heap(MinHeap *heap, HuffNode *node) {
    heap->size++;
    int i = heap->size - 1;
    while (i && node->freq < heap->array[(i - 1) / 2]->freq) {
        heap->array[i] = heap->array[(i - 1) / 2];
        i = (i - 1) / 2;
    }
    heap->array[i] = node;
}

void free_heap(MinHeap *heap) {
    free(heap->array);
    free(heap);
}
