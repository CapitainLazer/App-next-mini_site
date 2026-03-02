'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import ProductCard from '../components/ProductCard';
import styles from './page.module.scss';
import { Product, Category } from '../lib/dummyjson';

type SortOption = 'price-asc' | 'price-desc' | 'rating-desc' | 'name-asc';

interface FilterState {
  category: string;
  minPrice: number;
  maxPrice: number;
  minRating: number;
  sort: SortOption;
  search: string;
  page: number;
}

const ITEMS_PER_PAGE = 12;
const MAX_PRICE = 200000;

export default function ProductsPage() {
  const searchParams = useSearchParams();
  
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalProducts, setTotalProducts] = useState(0);

  const [filters, setFilters] = useState<FilterState>({
    category: searchParams.get('category') || 'all',
    minPrice: parseInt(searchParams.get('minPrice') || '0'),
    maxPrice: parseInt(searchParams.get('maxPrice') || String(MAX_PRICE)),
    minRating: parseFloat(searchParams.get('minRating') || '0'),
    sort: (searchParams.get('sort') as SortOption) || 'name-asc',
    search: searchParams.get('search') || '',
    page: parseInt(searchParams.get('page') || '1'),
  });

  // Fetch tous les produits et catégories au montage
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch catégories
        const categoriesRes = await fetch(
          'https://dummyjson.com/products/categories'
        );
        const categoriesData = await categoriesRes.json();
        setCategories(
          categoriesData.map((cat: string | { slug?: string; name?: string }) => 
            typeof cat === 'string' 
              ? { slug: cat, name: cat.charAt(0).toUpperCase() + cat.slice(1) }
              : cat
          )
        );

        // Fetch tous les produits (limit=999 pour récupérer tous)
        const productsRes = await fetch(
          'https://dummyjson.com/products?limit=999'
        );
        const productsData = await productsRes.json();
        setProducts(productsData.products);
        setTotalProducts(productsData.total);
      } catch (error) {
        console.error('Erreur lors du chargement:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Appliquer les filtres
  useEffect(() => {
    let result = [...products];

    // Filtre catégorie
    if (filters.category !== 'all') {
      result = result.filter((p) => p.category === filters.category);
    }

    // Filtre prix
    result = result.filter(
      (p) => p.price >= filters.minPrice && p.price <= filters.maxPrice
    );

    // Filtre note
    result = result.filter((p) => p.rating >= filters.minRating);

    // Filtre recherche (titre + description)
    if (filters.search.trim()) {
      const query = filters.search.toLowerCase();
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query)
      );
    }

    // Tri
    switch (filters.sort) {
      case 'price-asc':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'rating-desc':
        result.sort((a, b) => b.rating - a.rating);
        break;
      case 'name-asc':
        result.sort((a, b) => a.title.localeCompare(b.title));
        break;
    }

    setFilteredProducts(result);
    setFilters((prev) => ({ ...prev, page: 1 })); // Reset à page 1
  }, [filters.category, filters.minPrice, filters.maxPrice, filters.minRating, filters.sort, filters.search, products]);

  // Pagination
  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);
  const startIdx = (filters.page - 1) * ITEMS_PER_PAGE;
  const paginatedProducts = filteredProducts.slice(
    startIdx,
    startIdx + ITEMS_PER_PAGE
  );

  const handleFilterChange = (key: keyof FilterState, value: any) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleReset = () => {
    setFilters({
      category: 'all',
      minPrice: 0,
      maxPrice: MAX_PRICE,
      minRating: 0,
      sort: 'name-asc',
      search: '',
      page: 1,
    });
  };

  if (loading) {
    return (
      <main className={styles.main}>
        <div className={`container ${styles.loadingContainer}`}>
          <p className={styles.loading}>Chargement des produits...</p>
        </div>
      </main>
    );
  }

  return (
    <main className={styles.main}>
      <div className={`container ${styles.wrapper}`}>
        {/* En-tête */}
        <div className={styles.header}>
          <div>
            <h1 className={styles.title}>Découvrez nos produits</h1>
            <p className={styles.subtitle}>
              {filteredProducts.length} résultat{filteredProducts.length > 1 ? 's' : ''}
            </p>
          </div>
        </div>

        {/* Filtres horizontaux en haut */}
        <div className={styles.filtersTop}>
          <input
            type="text"
            placeholder="🔍 Rechercher..."
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
            className={styles.searchInput}
          />
          
          <select
            value={filters.sort}
            onChange={(e) => handleFilterChange('sort', e.target.value as SortOption)}
            className={styles.select}
          >
            <option value="name-asc">Trier par : Nom</option>
            <option value="price-asc">Prix croissant</option>
            <option value="price-desc">Prix décroissant</option>
            <option value="rating-desc">Meilleure note</option>
          </select>
        </div>

        {/* Contenu principal */}
        <div className={styles.layoutMain}>
          {/* Barre de filtres latérale (sticky) */}
          <aside className={styles.sidebar}>
            <div className={styles.filtersCard}>
              <div className={styles.filterHeader}>
                <h2>Filtres</h2>
                <button 
                  onClick={handleReset} 
                  className={styles.resetLink}
                  title="Réinitialiser les filtres"
                >
                  Réinitialiser
                </button>
              </div>

              {/* Catégorie */}
              <div className={styles.filterGroup}>
                <label htmlFor="category">Catégorie</label>
                <select
                  id="category"
                  value={filters.category}
                  onChange={(e) => handleFilterChange('category', e.target.value)}
                  className={styles.select}
                >
                  <option value="all">Toutes les catégories</option>
                  {categories.map((cat) => (
                    <option key={cat.slug} value={cat.slug}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Prix */}
              <div className={styles.filterGroup}>
                <label htmlFor="minPrice">
                  Prix : ${filters.minPrice} - ${filters.maxPrice}
                </label>
                <div className={styles.priceInputs}>
                  <input
                    id="minPrice"
                    type="range"
                    min="0"
                    max={MAX_PRICE}
                    step="50"
                    value={filters.minPrice}
                    onChange={(e) =>
                      handleFilterChange('minPrice', parseInt(e.target.value))
                    }
                    className={styles.slider}
                  />
                  <input
                    id="maxPrice"
                    type="range"
                    min="0"
                    max={MAX_PRICE}
                    step="50"
                    value={filters.maxPrice}
                    onChange={(e) =>
                      handleFilterChange('maxPrice', parseInt(e.target.value))
                    }
                    className={styles.slider}
                  />
                </div>
              </div>

              {/* Note minimale */}
              <div className={styles.filterGroup}>
                <label htmlFor="minRating">
                  Note minimale : {filters.minRating.toFixed(1)} ⭐
                </label>
                <input
                  id="minRating"
                  type="range"
                  min="0"
                  max="5"
                  step="0.5"
                  value={filters.minRating}
                  onChange={(e) =>
                    handleFilterChange('minRating', parseFloat(e.target.value))
                  }
                  className={styles.slider}
                />
              </div>
            </div>
          </aside>

          {/* Grille produits */}
          <div className={styles.productsContainer}>
            {paginatedProducts.length > 0 ? (
              <>
                {/* Pagination en haut */}
                {totalPages > 1 && (
                  <div className={styles.pagination}>
                    <button
                      onClick={() =>
                        handleFilterChange('page', Math.max(1, filters.page - 1))
                      }
                      disabled={filters.page === 1}
                      className={styles.paginationBtn}
                    >
                      ← Précédent
                    </button>

                    <div className={styles.pageInfo}>
                      Page {filters.page} / {totalPages}
                    </div>

                    <button
                      onClick={() =>
                        handleFilterChange('page', Math.min(totalPages, filters.page + 1))
                      }
                      disabled={filters.page === totalPages}
                      className={styles.paginationBtn}
                    >
                      Suivant →
                    </button>
                  </div>
                )}

                <div className={styles.grid}>
                  {paginatedProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {/* Pagination en bas */}
                {totalPages > 1 && (
                  <div className={styles.pagination}>
                    <button
                      onClick={() =>
                        handleFilterChange('page', Math.max(1, filters.page - 1))
                      }
                      disabled={filters.page === 1}
                      className={styles.paginationBtn}
                    >
                      ← Précédent
                    </button>

                    <div className={styles.pageInfo}>
                      Page {filters.page} / {totalPages}
                    </div>

                    <button
                      onClick={() =>
                        handleFilterChange('page', Math.min(totalPages, filters.page + 1))
                      }
                      disabled={filters.page === totalPages}
                      className={styles.paginationBtn}
                    >
                      Suivant →
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className={styles.noResults}>
                <p>Aucun produit ne correspond à vos filtres.</p>
                <button onClick={handleReset} className={styles.resetBtn}>
                  Réinitialiser les filtres
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
