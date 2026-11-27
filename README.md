# LAB 5 — API REST CRUD Produits (Node.js / Express)

## Démarrage
```bash
npm install
npm start        # ou npm run dev (rechargement auto)
npm test
npm run swagger  # régénère src/docs/swagger-output.json seul
```
- API : http://localhost:3000/api/products
- Swagger UI : http://localhost:3000/api-docs (spec JSON : `/api-docs.json`)

## Architecture en couches
```
src/server.js                   point d'entrée : dotenv, Swagger, routes, 404, erreurs, listen
swagger.js                      swagger-autogen -> src/docs/swagger-output.json
src/routes/product.routes.js    routes + commentaires #swagger
src/middlewares/validator.middleware.js  règles express-validator
src/controllers/                HTTP -> service (req/res)
src/services/                   logique métier (404 si absent)
src/repositories/               tableau en mémoire (3 produits initiaux)
src/models/product.model.js     classe Product + validate() (utilisée par le service)
src/middlewares/error.middleware.js  gestion centralisée des erreurs
```

## Endpoints
| Méthode | URL | Description | Codes |
|---|---|---|---|
| GET | /api/products | Liste | 200 |
| GET | /api/products/:id | Détail | 200, 400, 404 |
| POST | /api/products | Création | 201, 400 |
| PUT | /api/products/:id | Remplacement (tous les champs requis) | 200, 400, 404 |
| PATCH | /api/products/:id | Modification partielle | 200, 400, 404 |
| DELETE | /api/products/:id | Suppression | 204, 400, 404 |

Corps : `{ "name": "Clavier", "price": 49.9, "stock": 10 }`

Erreur : `{ "success": false, "error": { "status": 404, "message": "Produit non trouvé" } }` (validation : `{ "success": false, "errors": [...] }`)

> Données en mémoire : perdues au redémarrage.
