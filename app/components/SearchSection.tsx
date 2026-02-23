"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import styles from "./SearchSection.module.scss";
import { Product } from "../lib/dummyjson";

// Composant client : gestion de l'interaction de recherche sans navigation.
export default function SearchSection() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const onSearch = async () => {
    if (!query.trim()) {
      setResults([]);
      setHasSearched(true);
      return;
    }
    setLoading(true);
    setError(null);
    setHasSearched(true);

    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);

      if (!response.ok) {
        throw new Error("Recherche indisponible.");
      }

      const data = (await response.json()) as { products?: Product[]; error?: string };

      if (data.error) {
        throw new Error(data.error);
      }

      setResults(data.products ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur inconnue");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className={styles.search}>
      <div className={styles.bar}>
        <input
          type="search"
          placeholder="Rechercher un produit"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <button type="button" onClick={onSearch} disabled={loading}>
          {loading ? "Recherche..." : "Rechercher"}
        </button>
      </div>

      {error && <p className={styles.error}>{error}</p>}

      {hasSearched && !loading && results.length === 0 && !error && (
        <p className={styles.empty}>Aucun résultat trouvé.</p>
      )}

      {results.length > 0 && (
        <div className={styles.results}>
          {results.map((product) => (
            <Link className={styles.card} key={product.id} href={`/product/${product.id}`}>
              <div className={styles.thumb}>
                <Image
                  src={product.thumbnail}
                  alt={product.title}
                  width={240}
                  height={180}
                  sizes="(max-width: 600px) 100vw, 240px"
                />
              </div>
              <div>
                <h4>{product.title}</h4>
                <span>{product.price} €</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
