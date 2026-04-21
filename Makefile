.PHONY: help install dev build lint clean docker-build docker-run db-migrate db-seed db-generate db-push db-studio docker-up docker-down docker-logs setup prod

# Default target
help:
	@echo "JNPk Project - Available Commands"
	@echo "=================================="
	@echo "install       Install npm dependencies"
	@echo "dev          Start development server"
	@echo "build        Build for production"
	@echo "lint         Lint code"
	@echo "clean        Clean build artifacts"
	@echo "docker-up    Start Docker containers"
	@echo "docker-down  Stop Docker containers"
	@echo "docker-logs  View Docker logs"
	@echo "db-generate Generate Prisma client"
	@echo "db-push     Push schema to database"
	@echo "db-migrate  Run database migrations"
	@echo "db-seed     Seed database"
	@echo "db-studio   Open Prisma Studio"
	@echo "setup       Full setup (install + generate + docker-up)"
	@echo "prod        Production build (clean + install + build)"

# Install dependencies
install:
	npm install

# Development server
dev:
	npm run dev

# Build production
build:
	npm run build

# Lint code
lint:
	npm run lint

# Clean build artifacts
clean:
	rm -rf .next
	rm -rf node_modules

# Docker build
docker-build:
	docker build -t jnpk-app:latest .

# Docker run (standalone)
docker-run:
	docker run -p 3000:3000 --env-file .env jnpk-app:latest

# Database generate Prisma client
db-generate:
	npx prisma generate

# Database push schema
db-push:
	npx prisma db push

# Database migrations
db-migrate:
	npx prisma migrate deploy

# Database seed
db-seed:
	npx prisma db seed

# Prisma Studio (database GUI)
db-studio:
	npx prisma studio

# Docker Compose up
docker-up:
	docker-compose up -d

# Docker Compose down
docker-down:
	docker-compose down

# Docker Compose logs
docker-logs:
	docker-compose logs -f

# Docker Compose rebuild
docker-rebuild:
	docker-compose up -d --build

# Full setup (for new developers)
setup: install db-generate docker-up

# Production build
prod: clean install build

# Stop and remove all containers and volumes
docker-clean:
	docker-compose down -v

# Run tests
test:
	npm run test
