# Docker Setup Guide for Vuqa360 / Sideways

This guide explains how to run the entire Vuqa360 application stack using Docker and Docker Compose.

## Architecture Overview

The application consists of the following services:

- **PostgreSQL**: Database server
- **Redis**: Cache and queue management
- **Backend**: Fastify.js API server (Node.js)
- **Frontend**: React dashboard (Vite + Nginx)
- **Nginx**: Reverse proxy (optional but recommended)

## Prerequisites

- Docker Engine 20.10+
- Docker Compose 2.0+
- At least 4GB of available RAM
- 10GB of free disk space

## Quick Start

1. **Clone the repository** (if you haven't already):
   ```bash
   git clone <repository-url>
   cd Vuqa360
   ```

2. **Create environment file**:
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and update all the required values (see Environment Variables section below).

3. **Build and start all services**:
   ```bash
   docker-compose up -d --build
   ```

4. **Run database migrations**:
   ```bash
   docker-compose exec backend npx prisma migrate deploy
   ```

5. **Access the application**:
   - Frontend: http://localhost:80 (or port specified in `.env`)
   - Backend API: http://localhost:5000
   - API Documentation: http://localhost:5000/api-docs
   - PostgreSQL: localhost:5432
   - Redis: localhost:6379

## Environment Variables

Create a `.env` file in the root directory with the following variables:

### Required Variables

```bash
# Database
POSTGRES_USER=sideways
POSTGRES_PASSWORD=your_secure_password
POSTGRES_DB=sideways_db
DATABASE_URL=postgresql://sideways:your_secure_password@postgres:5432/sideways_db

# Redis
REDIS_URL=redis://redis:6379

# Backend
JWT_SECRET=your_jwt_secret_key
PORT=5000

# Admin User (for initial setup)
ADMIN_USER=admin
ADMIN_EMAIL=admin@sideways.com
ADMIN_PASSWORD=your_admin_password

# SMTP (Email)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_smtp_username
SMTP_USER_EMAIL=your_email@example.com
SMTP_MAIL_API_KEY=your_smtp_api_key

# AWS S3 (File Storage)
AWS_ACCESS_KEY_ID=your_aws_key
AWS_SECRET_ACCESS_KEY=your_aws_secret
AWS_REGION=us-east-1
AWS_S3_BUCKET=your_bucket_name

# Frontend
VITE_API_URL=http://localhost:5000
```

### Optional Variables

```bash
# Firebase (Push Notifications)
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_PRIVATE_KEY=your_private_key
FIREBASE_CLIENT_EMAIL=your_client_email

# Monitoring
SENTRY_DSN=your_sentry_dsn
VITE_SENTRYDNS=your_sentry_dsn

# Application Info
APP_NAME=Sideways API
APP_DESCRIPTION=Sideways Transportation Management API
API_PREFIX=api-docs
APPLICATION_VERSION=1.0.0
```

## Docker Commands

### Start Services
```bash
# Start all services in detached mode
docker-compose up -d

# Start with logs visible
docker-compose up

# Rebuild and start
docker-compose up -d --build
```

### Stop Services
```bash
# Stop all services
docker-compose stop

# Stop and remove containers
docker-compose down

# Stop, remove containers, and volumes (⚠️ deletes data)
docker-compose down -v
```

### View Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f postgres
```

### Database Operations
```bash
# Run migrations
docker-compose exec backend npx prisma migrate deploy

# Generate Prisma Client
docker-compose exec backend npx prisma generate

# Access PostgreSQL CLI
docker-compose exec postgres psql -U sideways -d sideways_db

# Backup database
docker-compose exec postgres pg_dump -U sideways sideways_db > backup.sql

# Restore database
docker-compose exec -T postgres psql -U sideways sideways_db < backup.sql
```

### Service Management
```bash
# Restart a specific service
docker-compose restart backend

# View running containers
docker-compose ps

# Execute commands in a container
docker-compose exec backend sh
docker-compose exec frontend sh
```

## Service Details

### Backend Service
- **Port**: 5000 (configurable via `BACKEND_PORT`)
- **Health Check**: http://localhost:5000/health
- **API Docs**: http://localhost:5000/api-docs
- **Volumes**: 
  - `./Services/keys` - Firebase keys (read-only)
  - `./Services/secret-key` - Session secret key (read-only)

### Frontend Service
- **Port**: 3000 (configurable via `FRONTEND_PORT`)
- **Build**: Multi-stage Docker build (Node.js builder + Nginx production)
- **Static Files**: Served via Nginx

### PostgreSQL Service
- **Port**: 5432 (configurable via `POSTGRES_PORT`)
- **Data Persistence**: `postgres_data` volume
- **Health Check**: Automatic via `pg_isready`

### Redis Service
- **Port**: 6379 (configurable via `REDIS_PORT`)
- **Data Persistence**: `redis_data` volume
- **Health Check**: Automatic via `redis-cli ping`

### Nginx Service (Optional)
- **HTTP Port**: 80 (configurable via `NGINX_HTTP_PORT`)
- **HTTPS Port**: 443 (configurable via `NGINX_HTTPS_PORT`)
- **Configuration**: `./nginx/nginx.conf` and `./nginx/conf.d/default.conf`
- **Routes**:
  - `/` → Frontend
  - `/api/` → Backend API
  - `/socket.io/` → WebSocket connections

## Development Workflow

### Running in Development Mode

For development, you may want to run services individually:

1. **Start infrastructure only**:
   ```bash
   docker-compose up -d postgres redis
   ```

2. **Run backend locally** (with hot reload):
   ```bash
   cd Services
   npm install
   npm run dev
   ```

3. **Run frontend locally** (with hot reload):
   ```bash
   cd Dashboard
   npm install
   npm run dev
   ```

### Production Deployment

1. **Set production environment**:
   ```bash
   export NODE_ENV=production
   ```

2. **Build and start**:
   ```bash
   docker-compose -f docker-compose.yml up -d --build
   ```

3. **Run migrations**:
   ```bash
   docker-compose exec backend npx prisma migrate deploy
   ```

## Troubleshooting

### Backend won't start
- Check if PostgreSQL is healthy: `docker-compose ps postgres`
- Verify database connection string in `.env`
- Check backend logs: `docker-compose logs backend`

### Frontend build fails
- Ensure Node.js version matches (18.17.0)
- Clear node_modules and rebuild: `docker-compose build --no-cache frontend`

### Database connection errors
- Verify `DATABASE_URL` format in `.env`
- Check PostgreSQL is running: `docker-compose ps postgres`
- Test connection: `docker-compose exec postgres psql -U sideways -d sideways_db`

### Port conflicts
- Change port mappings in `docker-compose.yml` or `.env`
- Check what's using the port: `lsof -i :5000` (Linux/Mac) or `netstat -ano | findstr :5000` (Windows)

### Permission issues
- Ensure Docker has proper permissions
- On Linux, you may need: `sudo usermod -aG docker $USER`

## Data Persistence

Data is persisted in Docker volumes:
- `postgres_data`: Database files
- `redis_data`: Redis data
- `nginx_logs`: Nginx access/error logs

To backup volumes:
```bash
docker run --rm -v vuqa360_postgres_data:/data -v $(pwd):/backup alpine tar czf /backup/postgres_backup.tar.gz /data
```

## Security Considerations

1. **Change default passwords** in `.env`
2. **Use strong JWT_SECRET** (minimum 32 characters)
3. **Restrict database access** (don't expose PostgreSQL port publicly)
4. **Use HTTPS** in production (configure SSL in Nginx)
5. **Keep secrets out of version control** (use `.env` file, not committed)
6. **Regularly update** Docker images: `docker-compose pull`

## Network Architecture

All services communicate via the `sideways-network` Docker network:
- Services can reach each other by service name (e.g., `postgres`, `redis`, `backend`)
- External access is via exposed ports only
- Nginx acts as reverse proxy for external traffic

## Performance Tuning

- **PostgreSQL**: Adjust `shared_buffers` and `max_connections` in postgres config
- **Redis**: Configure memory limits if needed
- **Nginx**: Adjust `worker_processes` and `worker_connections`
- **Backend**: Consider using PM2 or cluster mode for multiple instances

## Support

For issues or questions:
1. Check logs: `docker-compose logs`
2. Verify environment variables
3. Check service health: `docker-compose ps`
4. Review this documentation

