# ARCHITECTURE - Mini Shop E-Commerce avec Next.js (App Router)

Ce document justifie les choix architecturaux pour l'exercice pédagogique "TP – Prise en main de Next.js (Server / Client Components)".

## Objectifs pédagogiques

1. **Server Components vs Client Components** : Comprendre quand utiliser chaque approche
2. **Rendu côté serveur (SSR)** : Fetcher les données directement depuis le serveur
3. **Navigation dynamique** : Routes avec slugs (`/category/[slug]`, `/product/[id]`)
4. **Gestion d'états et interactions** : Props typées, état local avec `useState`
5. **TypeScript strict** : Aucun `any`, interfaces pour tous les types
6. **Architecture structurée** : Organisation logique des dossiers et composants

## Structure de dossiers

```
app/
├── types/                  # Interfaces TypeScript (Product, Cart, User, etc.)
├── lib/                    # Utilitaires : fetch API, validators, helpers
├── components/             # Composants réutilisables
├── styles/                 # Fichiers SCSS globaux + variables
├── page.tsx               # Page d'accueil (/)
├── layout.tsx             # Layout racine
├── login/
│   └── page.tsx           # Page connexion (/login)
├── cart/
│   └── page.tsx           # Page panier (/cart)
├── category/
│   └── [slug]/
│       └── page.tsx       # Page catégorie (/category/[slug])
├── product/
│   └── [id]/
│       └── page.tsx       # Page détail produit (/product/[id])
└── products/
    └── page.tsx           # Page produits avec tri & pagination (/products?sort=...&page=...)
```

## Distinction Server Components vs Client Components

### Server Components (SSR) - Rendu côté serveur

**Pages et composants sans "use client"** : Exécutés côté serveur, pas de JS envoyé au navigateur.

- **`layout.tsx`** : Layout racine (récupère les catégories via fetch serveur)
- **`page.tsx` (accueil)** : Fetche 10 produits initiaux + affiche le menu catégories
- **`category/[slug]/page.tsx`** : Fetche les produits de la catégorie spécifiée
- **`product/[id]/page.tsx`** : Fetche les détails du produit
- **`products/page.tsx`** : Fetche les produits avec tri & pagination (paramètres URL validés)

**Avantages** :
- Pas de JS exécuté au navigateur → pages plus légères
- Accès direct à DummyJSON sans exposer d'URL secrètes
- Données fraîches à chaque requête
- Meilleur SEO (HTML complet envoyé d'emblée)

### Client Components (avec "use client") - Interactivité

**Composants marqués avec "use client"** : Exécutés dans le navigateur, gèrent l'état et réagissent aux événements.

- **`SearchSection.tsx`** : Recherche en temps réel sans navigation (état local, appel `/api/search`)
- **`LoginForm.tsx`** : Formulaire connexion, gère l'authentification utilisateur
- **`ProductCard.tsx`** : Affiche un produit (cliquable → `/product/[id]`)
- **`cart/page.tsx`** : Gestion du panier (quantités, suppression)

**Justification** :
- Recherche instantanée = interaction utilisateur directe
- Formulaires = gestion d'état local (`useState`)
- Modifications du panier = interactions dynamiques

## Typage TypeScript strict (obligatoire)

Dossier `types/` contient toutes les interfaces :

```typescript
// types/index.ts
export interface Product {
  id: number
  title: string
  description: string
  price: number
  rating: number
  category: string
  thumbnail: string
}

export interface Category {
  slug: string
  name: string
}

export interface User {
  id: number
  username: string
  email: string
  firstName: string
  lastName: string
}

export interface CartItem {
  id: number
  title: string
  price: number
  quantity: number
  thumbnail: string
}

export type SortOption = "price-asc" | "price-desc" | "rating-desc"
```

**Règles appliquées** :
- Aucun `any`
- Tous les props des composants typés
- Tous les retours de fonctions typés
- Validation des paramètres URL (`sort` doit être une `SortOption`)

## Pages & Flux de données

### Page d'accueil `/`
- **Composant** : `page.tsx` (Server Component)
- **Données** : 10 produits + menu des catégories
- **Fetch serveur** : `GET /products?limit=10` + `GET /products/categories`
- **Affichage** : Grille de `ProductCard` (cliquables) + menu catégories

### Page catégorie `/category/[slug]`
- **Composant** : `category/[slug]/page.tsx` (Server Component)
- **Paramètre** : slug de la catégorie (ex: `smartphones`)
- **Données** : Tous les produits de cette catégorie
- **Fetch serveur** : `GET /products/category/[slug]`
- **Affichage** : Menu catégories (highlight active) + grille produits

### Page produits avec tri & pagination `/products?sort=price-asc&page=2`
- **Composant** : `products/page.tsx` (Server Component)
- **Paramètres URL** :
  - `sort` : `"price-asc"` | `"price-desc"` | `"rating-desc"` (validé)
  - `page` : numéro de page (défaut : 1)
- **Données** : Produits triés et paginés
- **Fetch serveur** : Récupère tous les produits, trie et pagine côté serveur
- **Affichage** : Sélecteur tri + pagination (boutons prev/next) + grille

### Page produit `/product/[id]`
- **Composant** : `product/[id]/page.tsx` (Server Component)
- **Paramètre** : ID du produit
- **Données** : Détails complets du produit
- **Fetch serveur** : `GET /products/[id]`
- **Affichage** : Image, titre, prix, description, avis, etc.

### Page connexion `/login`
- **Composant** : `login/page.tsx` (Server Component)
- **Enfant** : `LoginForm.tsx` (Client Component avec "use client")
- **Form** : Username/password (fetch `POST /auth/login` sur DummyJSON)
- **Après succès** : Redirection `/cart` + stockage utilisateur

### Page panier `/cart`
- **Composant** : `cart/page.tsx` (Client Component avec "use client")
- **Données** : Items du panier (localStorage ou état)
- **Interactions** :
  - Augmenter/diminuer quantité
  - Supprimer un item
  - Total et sous-total automatiques
- **Protection** : Redirect `/login` si non authentifié

## Recherche en temps réel (sans navigation)

- **Composant** : `SearchSection.tsx` (Client Component)
- **Interaction** : Champ texte + suggestions dynamiques
- **Fetch** : Appel à `/api/search?q=searchTerm` (route API Next.js)
- **Affichage** : Résultats sous le champ sans changer de page

## Gestion des interactions & Props

Chaque composant reçoit des props fortement typées :

```typescript
interface ProductCardProps {
  product: Product
  onAddToCart?: (product: Product) => void
}

export function ProductCard({ product, onAddToCart }: ProductCardProps) {
  return (
    // ...
  )
}
```

État local typé avec `useState` :

```typescript
const [searchResults, setSearchResults] = useState<Product[]>([])
const [loading, setLoading] = useState<boolean>(false)
```

## Design & Responsive (SCSS)

### Structure SCSS
- **`styles/_variables.scss`** : Couleurs, breakpoints, spacing
- **`styles/_mixins.scss`** : Mixins responsives, grilles, composants réutilisables
- **Modules SCSS** : Chaque composant a un fichier `.module.scss` pour scoping local

### Mixins essentiels
```scss
@mixin respond($breakpoint) {
  @if $breakpoint == "sm" { @media (min-width: 640px) { @content } }
  @if $breakpoint == "md" { @media (min-width: 768px) { @content } }
  @if $breakpoint == "lg" { @media (min-width: 1024px) { @content } }
}

@mixin grid($cols: 1) {
  display: grid;
  grid-template-columns: repeat($cols, 1fr);
  gap: 1.5rem;
  
  @include respond("md") { grid-template-columns: repeat(min($cols * 2, 4), 1fr); }
}
```

### Design minimal et propre
- Grille de produits responsive (1 colonne → 4 colonnes)
- Images du produit visibles
- Titre, prix, note visibles
- Pas de listes brutes : cards avec shadow/hover
- Navigation claire

## API & Données (DummyJSON)

Les données proviennent de **DummyJSON** :
- **Tous les produits** : `GET /products`
- **Recherche** : `GET /products/search?q=keyword`
- **Catégories** : `GET /products/categories`
- **Par catégorie** : `GET /products/category/[slug]`
- **Détail produit** : `GET /products/[id]`
- **Connexion** : `POST /auth/login` avec username/password
- **Panier** : `POST /carts/add` avec productId/quantity

Tous les endpoints sont typés et validés dans `lib/api.ts`.

## Résumé des principes appliqués

1. ✅ **Server Components par défaut** → pages fetches données côté serveur
2. ✅ **Client Components au besoin** → interactions, formulaires, recherche
3. ✅ **TypeScript strict** → aucun `any`, interfaces partout
4. ✅ **Navigation dynamique** → slugs, [id], paramètres URL
5. ✅ **Architecture structurée** → dossiers logiques, séparation responsabilités
6. ✅ **SCSS responsive** → mixins, grilles, breakpoints
7. ✅ **Design lisible** → grilles, images, minimaliste mais propre
8. ✅ **Données typées** → toutes les réponses API validées
