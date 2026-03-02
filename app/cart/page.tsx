"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import styles from "./page.module.scss";

export default function CartPage() {
  const { items, removeItem, updateQuantity, clearCart, totalPrice } = useCart();
  const { isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login?redirect=/cart");
    }
  }, [isAuthenticated, router]);

  if (items.length === 0) {
    return (
      <main className={styles.empty}>
        <div className="container">
          <h1>Panier vide</h1>
          <p>Votre panier est actuellement vide.</p>
          <Link href="/" className={styles.backLink}>
            Retour à l'accueil
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className={styles.main}>
      <div className="container">
        <div className={styles.header}>
          <h1>Panier ({items.length} article{items.length > 1 ? "s" : ""})</h1>
          <button type="button" onClick={clearCart} className={styles.clearBtn}>
            Vider le panier
          </button>
        </div>

        <div className={styles.layout}>
          <div className={styles.items}>
            {items.map((item) => (
              <article key={item.id} className={styles.item}>
                <Link href={`/product/${item.id}`} className={styles.thumb}>
                  <Image
                    src={item.thumbnail}
                    alt={item.title}
                    width={120}
                    height={120}
                    sizes="120px"
                  />
                </Link>
                <div className={styles.details}>
                  <h3>
                    <Link href={`/product/${item.id}`}>{item.title}</Link>
                  </h3>
                  <p className={styles.price}>{item.price} €</p>
                </div>
                <div className={styles.quantity}>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                  >
                    −
                  </button>
                  <span>{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                  >
                    +
                  </button>
                </div>
                <p className={styles.subtotal}>
                  {(item.price * item.quantity).toFixed(2)} €
                </p>
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  className={styles.remove}
                >
                  ✕
                </button>
              </article>
            ))}
          </div>

          <aside className={styles.summary}>
            <h2>Récapitulatif</h2>
            <div className={styles.line}>
              <span>Sous-total</span>
              <span>{totalPrice.toFixed(2)} €</span>
            </div>
            <div className={styles.line}>
              <span>Livraison</span>
              <span>Gratuite</span>
            </div>
            <div className={styles.total}>
              <span>Total</span>
              <span>{totalPrice.toFixed(2)} €</span>
            </div>
            <button type="button" className={styles.checkout}>
              Commander
            </button>
          </aside>
        </div>
      </div>
    </main>
  );
}
