# Mueblería Hermanos Jota

Aplicación web full-stack (MERN) para la gestión y comercialización de muebles artesanales. El proyecto integra un frontend en React + Vite con una API REST en Node.js, Express y MongoDB Atlas.

## Enlaces en producción

- **Frontend (Vercel):** https://muebleria-hermanos-jota-wheat.vercel.app
- **Backend API (Render):** https://muebleria-hermanos-jota-uen1.onrender.com/api
- **Health check:** https://muebleria-hermanos-jota-uen1.onrender.com/api/health

> **Nota sobre Render Free:** El backend está alojado en el plan gratuito de Render. Tras un período de inactividad, la primera petición puede demorar entre **30 y 50 segundos** por *cold start* hasta que el servicio vuelve a estar activo.

## Estado del proyecto

- **Backend:** implementado, probado y desplegado en Render con conexión a MongoDB Atlas.
- **Frontend:** catálogo público, detalle de producto, contacto, autenticación, carrito persistente con revalidación contra la API, `/checkout` protegido, historial de pedidos y panel de administración de productos desplegados en Vercel.
- **Integración y despliegue:** completados en producción.

## Tecnologías

### Backend
- Node.js (ES Modules)
- Express 5
- MongoDB Atlas & Mongoose 9
- JSON Web Token (`jsonwebtoken`)
- `bcrypt`
- `cors` & `dotenv`
- Jest & Supertest

### Frontend
- React 19
- Vite 8
- React Router DOM 7
- CSS Modules + variables de diseño (`variables.css`) + Google Fonts (`Inter` y `Playfair Display`)

## Estructura del proyecto

```text
muebleria-hermanos-jota/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── constants/
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── models/
│   │   ├── repositories/
│   │   ├── routes/
│   │   ├── scripts/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── validators/
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   ├── API_CONTRACTS.md
│   ├── .env.example
│   ├── jest.config.js
│   └── package.json
│
├── client/
│   ├── public/
│   │   └── images/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── contexts/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   ├── vercel.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

## Instalación

Los comandos se ejecutan desde la carpeta raíz del proyecto.

Instalar las dependencias del backend:

```powershell
npm install --prefix .\backend
```

Instalar las dependencias del frontend:

```powershell
npm install --prefix .\client
```

## Variables de entorno

### Backend (`backend/.env`)

Crear un archivo `.env` dentro de `backend/` tomando como referencia `backend/.env.example`:

```env
PORT=4000
NODE_ENV=development
MONGO_URI=mongodb+srv://<usuario>:<password>@<cluster>.mongodb.net/hermanos_jota
JWT_SECRET=cambiar_por_secreto_seguro
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
ADMIN_NAME=Administrador Hermanos Jota
ADMIN_EMAIL=admin@hermanosjota.com.ar
ADMIN_PASSWORD=cambiar_por_password_seguro
```

### Frontend (`client/.env`)

Crear un archivo `.env` dentro de `client/` tomando como referencia `client/.env.example`:

```env
# URL base del backend (sin barra final; en Vercel debe apuntar al backend desplegado + /api)
VITE_API_URL=http://localhost:4000/api
# Solo aplica en desarrollo local cuando VITE_API_URL está vacío; en producción siempre se ignora.
VITE_USE_MOCK=false
```

**Importante:** no subir archivos `.env` al repositorio ni compartir contraseñas, credenciales o secretos.

## Ejecución en desarrollo

### Backend

```powershell
npm run dev --prefix .\backend
```

El servidor se ejecuta en `http://localhost:4000` y expone el health check en `http://localhost:4000/api/health`.

### Frontend

```powershell
npm run dev --prefix .\client
```

Vite inicia el servidor de desarrollo en `http://localhost:5173` por defecto.

## Datos iniciales (Seeds)

### Productos

Carga los 11 productos oficiales del catálogo con sus rutas de imagen en `/images/*.png`:

```powershell
cd backend
npm run seed
```

El script verifica los nombres existentes para evitar duplicados si se ejecuta más de una vez.

### Administrador

Crea el usuario administrador inicial utilizando `ADMIN_NAME`, `ADMIN_EMAIL` y `ADMIN_PASSWORD` configurados en `backend/.env`:

```powershell
cd backend
npm run seed:admin
```

Si el usuario ya existe, el script no lo modifica.

## Pruebas, lint y build

### Pruebas automatizadas del backend

```powershell
cd backend
npm test
```

Resultado verificado:
- **6 suites aprobadas**
- **55 pruebas aprobadas** (`0` fallidas)

Las pruebas cubren autenticación, perfiles, autorización por roles, productos, contactos y creación transaccional de pedidos.

### Lint y build del frontend

```powershell
cd client
npm run lint
npm run build
```

- `npm run lint`: verificación estática con ESLint sin errores.
- `npm run build`: generación del bundle de producción en `client/dist/`.

## Despliegue en producción

- **Base de datos (MongoDB Atlas):** cluster configurado con URI en `MONGO_URI` (soporta operaciones transaccionales para el descuento de stock en pedidos).
- **Backend (Render):**
  - **Root Directory:** `backend`
  - **Build Command:** `npm install`
  - **Start Command:** `npm start`
  - **Variables de entorno:** `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL=https://muebleria-hermanos-jota-wheat.vercel.app` (y variables `ADMIN_*` para ejecutar `npm run seed:admin`).
- **Frontend (Vercel):**
  - **Root Directory:** `client`
  - **Framework Preset:** `Vite`
  - **Build Command:** `npm run build`
  - **Output Directory:** `dist`
  - **Variables de entorno:** `VITE_API_URL=https://muebleria-hermanos-jota-uen1.onrender.com/api`
  - **Routing SPA:** configurado mediante `client/vercel.json` (`/(.*) -> /index.html`) para soportar rutas directas y recargas con React Router.

## Funcionalidades principales

### Tienda y usuarios
- Inicio con productos destacados según disponibilidad y categorías activas.
- Catálogo con búsqueda, filtrado por categoría y vista de detalle de producto.
- Formulario de contacto conectado a `POST /api/contact` con validaciones sincronizadas con el backend.
- Registro, inicio de sesión con JWT, perfil de usuario e historial de pedidos.
- Carrito persistente en `localStorage` con revalidación automática de precios y stock contra la API.
- Flujo de `/checkout` protegido con creación transaccional de pedidos y vaciado del carrito únicamente tras confirmación exitosa.

### Backend y administración
- Gestión de productos y categorías (`POST`, `PUT`, desactivación lógica `PATCH`) protegida por rol `admin`.
- Panel administrativo en `/admin/productos` para crear, editar y desactivar productos.
- Gestión de pedidos con descuento de stock mediante transacciones de Mongoose.
- Recepción y consulta de mensajes de contacto.

## Documentación de la API

Los contratos de endpoints, métodos HTTP, parámetros, payloads y requisitos de autenticación están documentados en:

`backend/API_CONTRACTS.md`

## Seguridad

- Las contraseñas se almacenan mediante hash de `bcrypt`.
- La autenticación utiliza tokens JWT (`Authorization: Bearer <token>`).
- Las rutas privadas y administrativas validan sesión y rol en el backend y en el router del frontend.
- CORS restringido al origen configurado en `CLIENT_URL`.
- Las credenciales y secretos se gestionan mediante variables de entorno y los archivos `.env` están excluidos en `.gitignore`.
