# Module Backend — LAB 5

Une petite API REST pour gérer des produits, faite avec Node.js et Express dans le cadre du LAB 5.

On peut lister, consulter, créer, modifier et supprimer des produits. Chaque produit a un nom, un prix et un stock.

Les produits sont gardés en mémoire, sans base de données. Au démarrage il y en a trois, et tout revient à zéro quand on relance le serveur.

## Lancer le projet

Il faut Node.js 18 ou plus récent.

```bash
npm install
npm run dev
```

Le serveur démarre sur http://localhost:3000. Avec `npm run dev`, il redémarre tout seul quand on modifie un fichier.

Pour changer le port, crée un fichier `.env` avec `PORT=4000`.

## La documentation

Ouvre http://localhost:3000/api-docs dans ton navigateur. Tu y verras toutes les routes, et tu pourras les essayer avec le bouton « Try it out ».

La documentation est générée automatiquement à chaque démarrage, à partir des commentaires `#swagger` du fichier des routes.

## Les routes

| Méthode | Adresse | Ce que ça fait |
|---|---|---|
| GET | `/api/products` | Liste tous les produits |
| GET | `/api/products/:id` | Affiche un produit |
| POST | `/api/products` | Crée un produit |
| PUT | `/api/products/:id` | Remplace un produit (nom, prix et stock obligatoires) |
| PATCH | `/api/products/:id` | Modifie seulement les champs envoyés |
| DELETE | `/api/products/:id` | Supprime un produit |

Un produit à envoyer ressemble à ça :

```json
{ "name": "Clavier", "price": 49.9, "stock": 10 }
```

Si les données ne sont pas bonnes (un prix négatif, par exemple), l'API répond 400 et explique ce qui ne va pas. Si le produit n'existe pas, elle répond 404.

## Tester avec curl sous Windows

Sous Windows PowerShell, il faut ajouter `--%` après `curl.exe`. Sinon, PowerShell enlève les guillemets du JSON et l'API reçoit des données cassées :

```powershell
curl.exe --% -X POST http://localhost:3000/api/products -H "Content-Type: application/json" -d "{\"name\":\"Tapis\",\"price\":10,\"stock\":5}"
```

## Les tests

```bash
npm test
```

Les tests démarrent le serveur, essaient chaque route (y compris les cas d'erreur), puis l'arrêtent.

## Comment le code est rangé

Une requête traverse les couches dans cet ordre :

1. **Routes** (`src/routes`) : associent chaque adresse à son traitement.
2. **Middlewares** (`src/middlewares`) : vérifient les données reçues et gèrent les erreurs.
3. **Controllers** (`src/controllers`) : lisent la requête et envoient la réponse.
4. **Services** (`src/services`) : appliquent les règles métier.
5. **Repositories** (`src/repositories`) : stockent les produits.

Le dossier `src/models` contient la classe `Product`, qui vérifie qu'un produit est valide. Le fichier `src/server.js` assemble le tout et démarre le serveur.
