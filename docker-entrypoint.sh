#!/bin/sh
set -e

echo "Waiting for database to be ready..."
until pg_isready -h postgres -U postgres; do
  echo "Waiting for postgres..."
  sleep 2
done

echo "Running database migrations..."
npx prisma db push

echo "Seeding database..."
npm run seed || echo "Seeding failed or already done"

echo "Starting application..."
exec "$@"