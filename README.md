# Gestión de usuarios

CRUD de usuarios con una interfaz en **Angular 18** y una **API REST en Node.js con Express**, publicado como demostración.

**Demo:** https://gestion-usuarios-jfg.vercel.app

## Qué hace

- Lista los usuarios y los filtra por nombre o correo.
- Crea y edita usuarios con un formulario reactivo que valida cada campo.
- Elimina con confirmación previa.
- La API vuelve a validar los datos y responde con mensajes claros (400, 404 y 409). El formulario muestra esos errores junto al campo que corresponde.

## Tecnologías

- **Frontend:** Angular 18 (componentes standalone, signals y el nuevo control flow), Angular Material y Tailwind CSS.
- **API:** Node.js, Express y Mongoose.
- **Datos:** MongoDB cuando se define `MONGODB_URI`. Sin esa variable, la API guarda en memoria (modo demostración).
- **Pruebas:** Jasmine y Karma.
- **Despliegue:** Vercel, con el sitio estático y la API como función serverless en el mismo dominio.

## Endpoints

| Método | Ruta | Qué hace |
| --- | --- | --- |
| GET | `/api/health` | Estado de la API y tipo de almacenamiento |
| GET | `/api/users` | Lista de usuarios |
| GET | `/api/users/:id` | Un usuario |
| POST | `/api/users` | Crea un usuario |
| PUT | `/api/users/:id` | Actualiza un usuario |
| DELETE | `/api/users/:id` | Elimina un usuario |

Cada usuario tiene `name`, `email`, `age` (entero de 0 a 120) y `address`.

## Correr en local

Probado con Node.js 22.

```bash
npm install                    # dependencias de la API
npm --prefix frontend install  # dependencias de Angular
npm run api                    # API en http://localhost:3000/api
npm run front                  # interfaz en http://localhost:4200
```

Pruebas unitarias:

```bash
npm --prefix frontend test
```

## Guardar en MongoDB

Sin configuración, los datos viven en la memoria del servidor y se reinician. Para guardarlos de forma permanente, define la cadena de conexión de tu base de datos (por ejemplo, de MongoDB Atlas):

```bash
MONGODB_URI="mongodb+srv://usuario:clave@tu-cluster.mongodb.net" npm run api
```

En Vercel se agrega como variable de entorno `MONGODB_URI`. Con `MONGODB_DB` puedes cambiar el nombre de la base de datos (por defecto, `UsersDb`).

## Estructura

```
api/index.js   API REST con Express (local y serverless)
frontend/      Aplicación Angular
backend/       Primera versión de la API, se conserva como referencia
vercel.json    Configuración del despliegue
```

---

Hecho por [Juan Felipe Gómez Castillo](https://juan-felipe-gomez.vercel.app/).
