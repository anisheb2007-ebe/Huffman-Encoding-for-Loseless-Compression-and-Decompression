#include <stdio.h>
#include <string.h>
#include "encode.h"
#include "decode.h"

int main(int argc, char *argv[]) {
    if (argc != 4) {
        printf("Usage: %s <compress|decompress> <input_file> <output_file>\n", argv[0]);
        return 1;
    }

    if (strcmp(argv[1], "compress") == 0) {
        if (encode_file(argv[2], argv[3])) {
            printf("Compression successful.\n");
            return 0;
        } else {
            printf("Compression failed.\n");
            return 1;
        }
    } else if (strcmp(argv[1], "decompress") == 0) {
        if (decode_file(argv[2], argv[3])) {
            printf("Decompression successful.\n");
            return 0;
        } else {
            printf("Decompression failed.\n");
            return 1;
        }
    } else {
        printf("Invalid mode. Use 'compress' or 'decompress'.\n");
        return 1;
    }
}
