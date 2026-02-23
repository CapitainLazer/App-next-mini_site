"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useCart } from "../context/CartContext";
import { Product } from "../lib/dummyjson";
import styles from "./ProductCard.module.scss";

// Composant client : carte produit avec ajout rapide au panier.
export default function ProductCard({ product }: { product: Product }) {
  const [added, setAdded] = useState(false);
  const { addItem } = useCart();

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <article className={styles.card}>
      <Link className={styles.thumb} href={`/product/${product.id}`}>
        <Image
          src={product.thumbnail}
          alt={product.title}
          width={320}
          height={220}
          sizes="(max-width: 600px) 100vw, 320px"
        />
      </Link>
      <div className={styles.body}>
        <h3>
          <Link href={`/product/${product.id}`}>{product.title}</Link>
        </h3>
        <div className={styles.footer}>
          <p className={styles.price}>{product.price} €</p>
          <button
            type="button"
            className={`${styles.quickAdd} ${added ? styles.added : ""}`}
            onClick={handleQuickAdd}
            title="Ajouter au panier"
          >
            {added ? "✓" : "+"}
          </button>
        </div>
        <Link
          className={styles.category}
          href={`/category/${encodeURIComponent(product.category)}`}
        >
          {product.category}
        </Link>
      </div>
    </article>
  );
}
