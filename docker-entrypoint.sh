#!/bin/sh

# Wait for database to be ready
echo "Waiting for database to be ready..."
while ! nc -z db 5432; do
  sleep 1
done

echo "Database is ready!"

# Run Prisma migrations
echo "Running Prisma migrations..."
pnpm prisma:migrate deploy

# Run Prisma seed (optional)
echo "Running Prisma seed..."
pnpm prisma:seed

# Start the application
echo "Starting application..."
exec pnpm start:prod
