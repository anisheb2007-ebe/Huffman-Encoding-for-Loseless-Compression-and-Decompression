FROM node:18-bullseye-slim

# Install GCC to compile the C backend
RUN apt-get update && apt-get install -y gcc make && rm -rf /var/lib/apt/lists/*

# Create app directory
WORKDIR /usr/src/app

# Copy the c_backend and compile
COPY c_backend ./c_backend
WORKDIR /usr/src/app/c_backend
RUN gcc *.c -o huffman

# Setup the web directory
WORKDIR /usr/src/app/web
COPY web/package*.json ./
RUN npm install

# Copy the rest of the web files
COPY web ./

# Expose the port
EXPOSE 3000

# Start the node server
CMD ["npm", "start"]
