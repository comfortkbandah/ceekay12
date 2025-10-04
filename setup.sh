#!/usr/bin/env bash
set -e
echo "Installing backend..."
cd backend
npm install
echo "Installing frontend..."
cd ../frontend
npm install
echo "To run backend: cd backend && npm run dev"
echo "To run frontend: cd frontend && npm run dev"
echo "Or use docker compose: docker compose up --build"