# Use an official Node.js image based on Debian (includes apt-get)
FROM node:20-bullseye

# Install C compiler tools (GCC, Make, Flex, Bison)
RUN apt-get update && \
    apt-get install -y gcc make flex bison && \
    rm -rf /var/lib/apt/lists/*

# Set working directory
WORKDIR /app

# Copy the entire project into the container
COPY . .

# Build the C Compiler using the Makefile
RUN make

# Switch to the web-app directory and install Node dependencies
WORKDIR /app/web-app
RUN npm install

# Expose the standard port
EXPOSE 3000

# Start the Node.js Express server
CMD ["npm", "start"]
