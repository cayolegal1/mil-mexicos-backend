# Mil México Backend

Backend API para la aplicación Mil México - Travel Gamification Platform construido con NestJS y Prisma.

## 🚀 Características

- **NestJS** - Framework de Node.js para aplicaciones escalables
- **Prisma** - ORM moderno y type-safe para TypeScript
- **PostgreSQL** - Base de datos relacional con IDs autoincrementables
- **JWT + Cookies HTTP-only** - Autenticación segura con cookies
- **OAuth Integration** - Google, Facebook, TikTok login
- **Email Notifications** - Sistema de notificaciones con Mailgun
- **Gamification** - Sistema de XP, niveles, badges y leaderboards
- **Geolocation** - Validación de check-ins con radio configurable
- **Swagger** - Documentación automática de la API
- **TypeScript** - Tipado estático para mayor robustez
- **Validation** - Validación automática de datos con class-validator
- **Security** - Helmet, CORS, rate limiting

## 📋 Requisitos previos

Asegúrate de tener instalados los siguientes programas antes de comenzar:

- Node.js (v18 o superior)
- pnpm (v8 o superior)
- PostgreSQL (v13 o superior)

```bash
npm install -g pnpm
```

## 🛠️ Instalación

1. Clona el repositorio:

```bash
git clone <repository-url>
cd mil-mexicos-backend
```

2. Instala las dependencias:

```bash
pnpm install
```

3. Configura las variables de entorno:

```bash
cp env.example .env
```

Edita el archivo `.env` con tus configuraciones:

```env
# Application Configuration
APP_NAME=Mil México Backend
NODE_ENV=development
PORT=3000
API_PREFIX=api
CORS_ORIGIN=http://localhost:5173
FRONTEND_URL=http://localhost:5173
COOKIE_SECRET=your-cookie-secret-change-this-in-production
COOKIE_DOMAIN=localhost

# Database Configuration
DATABASE_URL="postgresql://admin:admin123@localhost:5432/mil_mexicos?schema=public"
DIRECT_URL="postgresql://admin:admin123@localhost:5432/mil_mexicos?schema=public"

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-this-in-production
JWT_REFRESH_EXPIRES_IN=7d

# Email Configuration (Mailgun)
EMAIL_HOST=smtp.mailgun.org
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=alfredo.najerag@gmail.com
EMAIL_PASS=PW5x9wRvBBF!fCG
EMAIL_FROM=noreply@milmexicos.com

# OAuth Configuration
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_CALLBACK_URL=http://localhost:3000/api/auth/google/callback

FACEBOOK_APP_ID=your-facebook-app-id
FACEBOOK_APP_SECRET=your-facebook-app-secret
FACEBOOK_CALLBACK_URL=http://localhost:3000/api/auth/facebook/callback
```

4. Configura la base de datos:

```bash
# Genera el cliente de Prisma
pnpm prisma:generate

# Aplica las migraciones
pnpm prisma:migrate

# Opcional: Ejecuta el seed para datos iniciales
pnpm prisma:seed
```

## 🚀 Uso

### Desarrollo

#### Iniciar la base de datos PostgreSQL

```bash
# Iniciar solo la base de datos PostgreSQL con Docker
pnpm docker:start

# En otra terminal, iniciar el backend
pnpm start:dev
```

#### Comandos Docker útiles

```bash
# Iniciar base de datos PostgreSQL
pnpm docker:start

# Ver logs de la base de datos
pnpm docker:logs

# Ver estado de la base de datos
pnpm docker:status

# Parar base de datos
pnpm docker:stop

# Limpiar base de datos (contenedor y volúmenes)
pnpm docker:clean

# Resetear base de datos (¡destructivo!)
pnpm docker:reset

# Limpiar todo (elimina volúmenes)
pnpm docker:clean

# Resetear base de datos
pnpm docker:reset
```

### Otros comandos útiles

```bash
# Generar cliente de Prisma
pnpm prisma:generate

# Aplicar cambios al schema
pnpm prisma:push

# Crear nueva migración
pnpm prisma:migrate

# Abrir Prisma Studio
pnpm prisma:studio

# Ejecutar seed
pnpm prisma:seed

# Linting
pnpm lint

# Tests
pnpm test
```

## 📚 Documentación de la API

Una vez que el servidor esté ejecutándose, puedes acceder a la documentación de Swagger en:

- **Desarrollo**: http://localhost:3000/api/docs

## 🎯 Funcionalidades Principales

### 🔐 Autenticación

- Registro e inicio de sesión con email/contraseña
- OAuth con Google, Facebook y TikTok
- Cookies HTTP-only para mayor seguridad
- Sistema de refresh tokens
- Perfiles públicos/privados

### 🎮 Gamificación

- Sistema de XP y niveles
- Badges por logros y hitos
- Leaderboards locales, nacionales y globales
- Estadísticas de transporte y distancia
- Sistema de suscripciones (Free, Tier 1, Tier 2)

### 🗺️ Geolocalización

- Challenges geolocalizados y no geolocalizados
- Validación de check-ins con radio configurable
- Pueblos Mágicos y ubicaciones especiales
- Tracking de distancia recorrida

### 📧 Notificaciones

- Notificaciones por email con Mailgun
- Notificaciones in-app
- Alertas de badges ganados
- Notificaciones de nuevos seguidores

### 👥 Social

- Sistema de seguimiento entre usuarios
- Comentarios en check-ins
- Likes y interacciones
- Perfiles públicos con estadísticas

### 🏆 Challenges

- Categorías: Pueblos Mágicos, Gastronomía, Arte y Cultura
- Dificultad: Fácil, Medio, Difícil
- Acceso por nivel de suscripción
- Sistema de moderación automática y manual

## 🏗️ Estructura del proyecto

```
src/
├── api/                    # Módulos principales de la API
│   ├── auth/              # Autenticación y autorización
│   │   ├── controllers/   # Controladores de auth
│   │   ├── services/      # Servicios de auth
│   │   ├── dto/          # Data Transfer Objects
│   │   ├── guards/       # Guards de autenticación
│   │   ├── strategies/   # Estrategias de Passport (JWT, Google, Facebook)
│   │   └── decorators/   # Decoradores personalizados
│   ├── users/            # Gestión de usuarios
│   ├── challenges/       # Sistema de desafíos
│   ├── checkins/         # Sistema de check-ins
│   ├── badges/           # Sistema de insignias
│   ├── notifications/    # Sistema de notificaciones
│   └── api.module.ts     # Módulo principal de la API
├── core/                  # Elementos centrales y reutilizables
│   ├── config/           # Configuración global
│   ├── database/         # Configuración de base de datos
│   ├── middlewares/      # Middlewares personalizados
│   ├── observability/    # Logging y monitoreo
│   └── services/         # Servicios globales (Email)
├── module/               # Módulos generales
│   └── health/          # Health checks
└── main.ts              # Punto de entrada de la aplicación
```

## 🔧 Configuración

### Variables de entorno

| Variable         | Descripción                        | Valor por defecto                                                    |
| ---------------- | ---------------------------------- | -------------------------------------------------------------------- |
| `APP_NAME`       | Nombre de la aplicación            | Mil México Backend                                                   |
| `NODE_ENV`       | Entorno de ejecución               | development                                                          |
| `PORT`           | Puerto del servidor                | 3000                                                                 |
| `API_PREFIX`     | Prefijo de la API                  | api                                                                  |
| `CORS_ORIGIN`    | Orígenes permitidos para CORS      | http://localhost:5173                                                |
| `DATABASE_URL`   | URL de conexión a la base de datos | postgresql://admin:admin123@localhost:5432/mil_mexicos?schema=public |
| `JWT_SECRET`     | Clave secreta para JWT             | -                                                                    |
| `JWT_EXPIRES_IN` | Tiempo de expiración del JWT       | 24h                                                                  |

## 🧪 Testing

```bash
# Tests unitarios
pnpm test

# Tests en modo watch
pnpm test:watch

# Tests con coverage
pnpm test:cov

# Tests e2e
pnpm test:e2e
```

## 📝 Scripts disponibles

- `pnpm start:dev` - Inicia el servidor en modo desarrollo
- `pnpm build` - Construye el proyecto
- `pnpm start:prod` - Inicia el servidor en modo producción
- `pnpm lint` - Ejecuta el linter
- `pnpm prisma:generate` - Genera el cliente de Prisma
- `pnpm prisma:push` - Aplica cambios al schema
- `pnpm prisma:migrate` - Crea y aplica migraciones
- `pnpm prisma:studio` - Abre Prisma Studio
- `pnpm prisma:seed` - Ejecuta el seed de datos

## 🤝 Contribución

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia UNLICENSED.
