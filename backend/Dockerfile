# Use an official Node.js runtime as the base image
FROM node:20-alpine

# Set the working directory in the container
WORKDIR /app

# Copy package.json and package-lock.json (if available)
# to install dependencies first. This leverages Docker's layer caching.
COPY package*.json ./

# Install application dependencies
# Use --production to skip dev dependencies in the final image
RUN npm install --production

# Copy the rest of the application code
COPY . .

# Expose the port the app runs on
EXPOSE 5000

# Command to run the application
# First, run the migration script to set up the database schema,
# then start the Node.js server.
CMD sh -c "node migrate.js && npm start"
