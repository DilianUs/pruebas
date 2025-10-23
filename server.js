// server.js
const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const port = 3000;
const DATA_FILE = path.join(__dirname, 'data.json');
const SECRET_TOKEN = 'mi-token-secreto-123'; // Token de prueba

app.use(bodyParser.json());

// --- Funciones de Utilidad (Simulación de DB) ---
const readData = () => {
  try {
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(data);
  } catch (e) {
    return { products: [] };
  }
};

const writeData = (data) => {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
};

// --- Middleware de Autenticación ---
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Espera "Bearer [TOKEN]"

  if (token == null || token !== SECRET_TOKEN) {
    return res.status(401).json({ error: 'Acceso denegado. Token inválido.' });
  }

  next(); // Si el token es correcto, pasa al siguiente middleware/ruta
};

// --- ENDPOINTS ---

// 1. Endpoint de LOGIN (sin autenticación)
app.post('/login', (req, res) => {
  const { username, password } = req.body;

  // Simulación de credenciales válidas
  if (username === 'testuser' && password === 'testpass') {
    // En un caso real, aquí se generaría un JWT. Aquí solo devolvemos el token simple.
    return res.status(200).json({ token: SECRET_TOKEN });
  } else {
    return res.status(401).json({ error: 'Credenciales inválidas.' });
  }
});

// 2. Endpoint para CREAR PRODUCTO (REQUIERE TOKEN)
app.post('/products', authenticateToken, (req, res) => {
  const { name, price } = req.body;

  if (!name || !price) {
    return res.status(400).json({ error: 'Faltan campos (name y price) en el producto.' });
  }

  const data = readData();
  const newProduct = { id: Date.now(), name, price };
  data.products.push(newProduct);
  writeData(data);

  res.status(201).json(newProduct);
});

// 3. Endpoint inicial (sin autenticación, para pruebas básicas)
app.get('/', (req, res) => {
  res.status(200).send('Servidor de prueba listo para recibir carga.');
});

app.listen(port, () => {
  console.log(`Servidor de prueba corriendo en http://localhost:${port}`);
});