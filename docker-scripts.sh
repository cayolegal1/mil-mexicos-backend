#!/bin/bash

# Mil México Backend - Docker Scripts
# Convenient scripts for managing PostgreSQL database

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if Docker is running
check_docker() {
    if ! docker info > /dev/null 2>&1; then
        print_error "Docker is not running. Please start Docker and try again."
        exit 1
    fi
}

# Start PostgreSQL database
start_db() {
    print_status "Starting PostgreSQL database..."
    check_docker
    docker-compose up -d db
    print_success "PostgreSQL database started!"
    print_status "Database is running on port 5432"
    print_status "Connection string: postgresql://admin:admin123@localhost:5432/mil_mexicos"
    print_status "Start the backend with: pnpm start:dev"
}

# Stop database
stop_db() {
    print_status "Stopping PostgreSQL database..."
    docker-compose down
    print_success "PostgreSQL database stopped!"
}

# View database logs
db_logs() {
    print_status "Showing PostgreSQL logs..."
    docker-compose logs -f db
}

# Clean up database
clean() {
    print_warning "This will remove the database container and volume!"
    read -p "Are you sure? (y/N): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        print_status "Cleaning up database..."
        docker-compose down -v --remove-orphans
        docker system prune -f
        print_success "Database cleanup completed!"
    else
        print_status "Cleanup cancelled."
    fi
}

# Reset database
reset_db() {
    print_warning "This will reset the PostgreSQL database and lose all data!"
    read -p "Are you sure? (y/N): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        print_status "Resetting database..."
        docker-compose down
        docker volume rm mil_mexicos_postgres 2>/dev/null || true
        docker-compose up -d db
        print_success "Database reset completed!"
        print_status "Run 'pnpm prisma:migrate' and 'pnpm prisma:seed' to set up the database"
    else
        print_status "Database reset cancelled."
    fi
}

# Show database status
status() {
    print_status "Database status:"
    docker-compose ps
}

# Show help
show_help() {
    echo "Mil México Backend - Database Docker Scripts"
    echo ""
    echo "Usage: $0 [COMMAND]"
    echo ""
    echo "Commands:"
    echo "  start      Start PostgreSQL database"
    echo "  stop       Stop PostgreSQL database"
    echo "  logs       Show PostgreSQL logs"
    echo "  status     Show database status"
    echo "  clean      Remove database container and volume"
    echo "  reset      Reset PostgreSQL database (destructive!)"
    echo "  help       Show this help message"
    echo ""
    echo "Examples:"
    echo "  $0 start       # Start database"
    echo "  $0 logs        # Show database logs"
    echo "  $0 reset       # Reset database"
}

# Main script logic
case "${1:-help}" in
    "start")
        start_db
        ;;
    "stop")
        stop_db
        ;;
    "logs")
        db_logs
        ;;
    "status")
        status
        ;;
    "clean")
        clean
        ;;
    "reset")
        reset_db
        ;;
    "help"|*)
        show_help
        ;;
esac