// API REST de usuarios.
// Corre igual en local (node api/index.js) y como función serverless en Vercel.
// Si existe la variable MONGODB_URI guarda en MongoDB; si no, usa memoria (modo demostración).
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const { randomUUID } = require('crypto');

const MAX_USERS = 50;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/* ---------- Validación ---------- */

function httpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function validate(body) {
  const input = body || {};
  const errors = {};
  const name = typeof input.name === 'string' ? input.name.trim() : '';
  const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
  const address = typeof input.address === 'string' ? input.address.trim() : '';
  const age = Number(input.age);

  if (name.length < 2 || name.length > 80) errors.name = 'El nombre debe tener entre 2 y 80 caracteres.';
  if (!EMAIL_RE.test(email) || email.length > 120) errors.email = 'Escribe un correo válido.';
  if (!Number.isInteger(age) || age < 0 || age > 120) errors.age = 'La edad debe ser un número entero entre 0 y 120.';
  if (address.length < 3 || address.length > 160) errors.address = 'La dirección debe tener entre 3 y 160 caracteres.';

  if (Object.keys(errors).length) return { errors: errors };
  return { data: { name: name, email: email, age: age, address: address } };
}

/* ---------- Almacenamiento en memoria (modo demostración) ---------- */

function seedUsers() {
  const now = Date.now();
  return [
    { name: 'Laura Martínez', email: 'laura.martinez@example.com', age: 29, address: 'Calle 10 # 5-20, Tuluá' },
    { name: 'Carlos Rojas', email: 'carlos.rojas@example.com', age: 41, address: 'Carrera 25 # 30-15, Cali' },
    { name: 'Valentina Ospina', email: 'valentina.ospina@example.com', age: 23, address: 'Avenida 4 Norte # 12-40, Cali' }
  ].map(function (user, index) {
    return Object.assign({ _id: randomUUID(), createdAt: new Date(now + index).toISOString() }, user);
  });
}

const memoryStore = {
  users: seedUsers(),
  async list() {
    return this.users;
  },
  async get(id) {
    return this.users.find(function (user) { return user._id === id; }) || null;
  },
  async create(data) {
    if (this.users.length >= MAX_USERS) throw httpError(409, 'La demostración admite hasta ' + MAX_USERS + ' usuarios.');
    const user = Object.assign({ _id: randomUUID(), createdAt: new Date().toISOString() }, data);
    this.users.push(user);
    return user;
  },
  async update(id, data) {
    const user = await this.get(id);
    if (!user) return null;
    return Object.assign(user, data);
  },
  async remove(id) {
    const index = this.users.findIndex(function (user) { return user._id === id; });
    if (index === -1) return false;
    this.users.splice(index, 1);
    return true;
  }
};

/* ---------- Almacenamiento en MongoDB ---------- */

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 120 },
    age: { type: Number, required: true, min: 0, max: 120 },
    address: { type: String, required: true, trim: true, maxlength: 160 }
  },
  { timestamps: { createdAt: true, updatedAt: false }, versionKey: false }
);

const User = mongoose.models.User || mongoose.model('User', userSchema);
let connection = null;

function connect() {
  if (!connection) {
    connection = mongoose.connect(process.env.MONGODB_URI, {
      dbName: process.env.MONGODB_DB || 'UsersDb',
      serverSelectionTimeoutMS: 5000
    }).catch(function (error) {
      connection = null;
      throw error;
    });
  }
  return connection;
}

const mongoStore = {
  async list() {
    await connect();
    return User.find().sort({ createdAt: 1 }).lean();
  },
  async get(id) {
    await connect();
    if (!mongoose.isValidObjectId(id)) return null;
    return User.findById(id).lean();
  },
  async create(data) {
    await connect();
    if ((await User.estimatedDocumentCount()) >= MAX_USERS) {
      throw httpError(409, 'La demostración admite hasta ' + MAX_USERS + ' usuarios.');
    }
    const user = await User.create(data);
    return user.toObject();
  },
  async update(id, data) {
    await connect();
    if (!mongoose.isValidObjectId(id)) return null;
    return User.findByIdAndUpdate(id, data, { new: true, runValidators: true }).lean();
  },
  async remove(id) {
    await connect();
    if (!mongoose.isValidObjectId(id)) return false;
    return Boolean(await User.findByIdAndDelete(id));
  }
};

const storage = process.env.MONGODB_URI ? 'mongodb' : 'memory';
const store = storage === 'mongodb' ? mongoStore : memoryStore;

/* ---------- Rutas ---------- */

// Pasa los errores de las rutas async al manejador de errores de Express
function handle(fn) {
  return function (req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

const router = express.Router();

router.get('/health', function (req, res) {
  res.json({ ok: true, storage: storage });
});

router.get('/users', handle(async function (req, res) {
  res.json(await store.list());
}));

router.get('/users/:id', handle(async function (req, res) {
  const user = await store.get(req.params.id);
  if (!user) return res.status(404).json({ message: 'Usuario no encontrado.' });
  res.json(user);
}));

router.post('/users', handle(async function (req, res) {
  const result = validate(req.body);
  if (result.errors) return res.status(400).json({ message: 'Revisa los datos del formulario.', errors: result.errors });
  res.status(201).json(await store.create(result.data));
}));

router.put('/users/:id', handle(async function (req, res) {
  const result = validate(req.body);
  if (result.errors) return res.status(400).json({ message: 'Revisa los datos del formulario.', errors: result.errors });
  const user = await store.update(req.params.id, result.data);
  if (!user) return res.status(404).json({ message: 'Usuario no encontrado.' });
  res.json(user);
}));

router.delete('/users/:id', handle(async function (req, res) {
  const removed = await store.remove(req.params.id);
  if (!removed) return res.status(404).json({ message: 'Usuario no encontrado.' });
  res.status(204).end();
}));

const app = express();
app.use(cors());
app.use(express.json({ limit: '10kb' }));
app.use('/api', router);

app.use(function (req, res) {
  res.status(404).json({ message: 'Ruta no encontrada.' });
});

// eslint-disable-next-line no-unused-vars
app.use(function (error, req, res, next) {
  if (error.type === 'entity.parse.failed') return res.status(400).json({ message: 'El cuerpo de la petición no es JSON válido.' });
  const status = error.status || 500;
  if (status === 500) console.error(error);
  res.status(status).json({ message: status === 500 ? 'Error interno del servidor.' : error.message });
});

module.exports = app;

if (require.main === module) {
  const port = process.env.PORT || 3000;
  app.listen(port, function () {
    console.log('API lista en http://localhost:' + port + '/api (almacenamiento: ' + storage + ')');
  });
}
