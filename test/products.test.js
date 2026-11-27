import { test, before, after } from 'node:test';
import assert from 'node:assert';
import { spawn } from 'node:child_process';
import { Product } from '../src/models/product.model.js';

// server.js démarre lui-même le serveur : on le lance dans un processus séparé.
const PORT = 4000 + Math.floor(Math.random() * 1000);
const base = `http://localhost:${PORT}`;
let server;
before(() => new Promise((resolve, reject) => {
  server = spawn(process.execPath, ['src/server.js'], { env: { ...process.env, PORT } });
  server.stdout.on('data', (d) => d.toString().includes('Serveur démarré') && resolve());
  server.on('exit', (code) => reject(new Error(`server.js arrêté (code ${code})`)));
}));
after(() => server.kill());

const call = (method, url, body) =>
  fetch(base + url, { method, headers: { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });

test('CRUD complet', async () => {
  // Exemple de l'énoncé : GET /api/products/2
  assert.deepStrictEqual(await (await call('GET', '/api/products/2')).json(), {
    success: true, data: { id: 2, name: 'Souris Sans Fil', price: 25.99, stock: 50 },
  });
  const list = await (await call('GET', '/api/products')).json();
  assert.ok(list.success && list.count === list.data.length && list.count >= 3);

  // Exemple de l'énoncé : POST /api/products
  let res = await call('POST', '/api/products', { name: 'Écran Samsung', price: 2500, stock: 20 });
  assert.strictEqual(res.status, 201);
  assert.deepStrictEqual(await res.json(), {
    success: true, message: 'Produit créé avec succès', data: { id: 4, name: 'Écran Samsung', price: 2500, stock: 20 },
  });

  res = await call('POST', '/api/products', { name: 'Clavier', price: 49.9, stock: 10 });
  const { id } = (await res.json()).data;

  res = await call('GET', `/api/products/${id}`);
  assert.strictEqual((await res.json()).data.name, 'Clavier');

  assert.strictEqual((await call('PUT', `/api/products/${id}`, { price: 39.9 })).status, 400); // PUT complet exigé
  res = await call('PUT', `/api/products/${id}`, { name: 'Clavier', price: 39.9, stock: 8 });
  assert.deepStrictEqual((await res.json()).data, { id, name: 'Clavier', price: 39.9, stock: 8 });
  assert.strictEqual((await call('PUT', '/api/products/999', { name: 'X', price: 1, stock: 1 })).status, 404);

  assert.strictEqual((await call('GET', '/api/products')).status, 200);
  assert.strictEqual((await call('DELETE', `/api/products/${id}`)).status, 204);
  assert.strictEqual((await call('GET', `/api/products/${id}`)).status, 404);
});

test('PUT puis PATCH (exemples de l\'énoncé)', async () => {
  let res = await call('PUT', '/api/products/1', { name: 'Laptop Pro Max', price: 1500, stock: 25 });
  assert.deepStrictEqual(await res.json(), {
    success: true, message: 'Produit mis à jour avec succès', data: { id: 1, name: 'Laptop Pro Max', price: 1500, stock: 25 },
  });

  res = await call('PATCH', '/api/products/1', { price: 1350 });
  assert.deepStrictEqual(await res.json(), {
    success: true, message: 'Produit modifié partiellement avec succès', data: { id: 1, name: 'Laptop Pro Max', price: 1350, stock: 25 },
  });

  assert.strictEqual((await call('PATCH', '/api/products/1', { stock: -1 })).status, 400);
  assert.strictEqual((await call('PATCH', '/api/products/999', { price: 1 })).status, 404);
});

test('validation : exemple de l\'énoncé', async () => {
  const res = await call('POST', '/api/products', { name: 'Laptop', price: -500, stock: 10 });
  assert.strictEqual(res.status, 400);
  assert.deepStrictEqual(await res.json(), {
    success: false,
    errors: [{ type: 'field', value: -500, msg: 'Le prix doit être un nombre positif ou nul', path: 'price', location: 'body' }],
  });
  const missing = await (await call('POST', '/api/products', { name: 'X', price: 1 })).json();
  assert.strictEqual(missing.errors[0].msg, 'Le champ stock est obligatoire');
});

test('middleware d\'erreur : exemple de l\'énoncé', async () => {
  const res = await call('GET', '/api/products/999');
  assert.strictEqual(res.status, 404);
  assert.deepStrictEqual(await res.json(), { success: false, error: { status: 404, message: 'Produit non trouvé' } });
});

test('validation et erreurs', async () => {
  assert.strictEqual((await call('POST', '/api/products', { name: '', price: -1 })).status, 400);
  assert.strictEqual((await call('GET', '/api/products/abc')).status, 400);
  const notFound = await call('GET', '/nope');
  assert.strictEqual(notFound.status, 404);
  assert.deepStrictEqual(await notFound.json(), { success: false, error: { message: 'Route non trouvée' } });
  assert.deepStrictEqual(await (await call('GET', '/')).json(), { message: 'Bienvenue sur l\'API REST Product - LAB 5' });
  const bad = await fetch(base + '/api/products', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{oops' });
  assert.strictEqual(bad.status, 400);
});

test('modèle Product', () => {
  assert.deepStrictEqual({ ...new Product('Souris', 0, 3) }, { name: 'Souris', price: 0, stock: 3 });
  assert.throws(() => new Product('  ', 1, 1), /nom/);
  assert.throws(() => new Product('A', Infinity, 1), /prix/);
  assert.throws(() => new Product('A', 1, 1.5), /stock/);
});

test('swagger disponible', async () => {
  const spec = await (await call('GET', '/api-docs.json')).json();
  assert.ok(spec.paths['/api/products/{id}']);
});
