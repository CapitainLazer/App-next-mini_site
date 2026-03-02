"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { Product } from "../lib/dummyjson";
import styles from "./AddToCartButton.module.scss";

// Composant client : interaction d'ajout au panier (contexte local).
export default function AddToCartButton({ product }: { product: Product }) {
  const [status, setStatus] = useState<"idle" | "done">("idle");
  const { addItem } = useCart();
  const { isAuthenticated } = useAuth();
  const router = useRouter();

  const handleAdd = () => {
    if (!isAuthenticated) {
      router.push(`/login?redirect=/product/${product.id}`);
      return;
    }
    addItem(product);
    setStatus("done");
    setTimeout(() => setStatus("idle"), 2000);
  };

  return (
    <div className={styles.wrapper}>
      <button type="button" onClick={handleAdd}>
        {status === "done" ? "✓ Ajouté !" : "Ajouter au panier"}
      </button>
    </div>
  );
}
