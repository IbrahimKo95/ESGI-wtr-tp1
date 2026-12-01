# WTR TP1 
Dépôt : https://github.com/IbrahimKo95/ESGI-wtr-tp1

## Lancement

```bash
docker compose up --build -d
```

Le serveur répond sur http://localhost:3000.

Page de suivi d'une commande : http://localhost:3000/?id=1

J'ai mis par défaut 2 commande dans le json vu que j'ai pas spécialement le temps de faire une page d'ajout de commande etc... 

## API

| Méthode | Route | Body | Réponses |
|---|---|---|---|
| GET | `/users` | | 200 |
| GET | `/products` | | 200 |
| GET | `/orders` | | 200 |
| GET | `/orders/:id` | | 200, 404 commande introuvable |
| POST | `/orders` | `{ "userId": 1, "productId": 1, "quantity": 2 }` | 201, 400 champ manquant ou invalide, 404 client ou produit introuvable, 409 stock insuffisant |
| PATCH | `/orders/:id/advance` | | 200, 404 commande introuvable, 409 commande déjà livrée ou annulée |
| PATCH | `/orders/:id/cancel` | | 200, 404 commande introuvable, 409 commande déjà expédiée, livrée ou annulée |

## Avancement

F1 à F10 et B3
