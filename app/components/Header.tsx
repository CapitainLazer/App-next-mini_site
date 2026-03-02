"use client";

import Link from "next/link";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import styles from "./Header.module.scss";

// Composant client : navigation globale avec compteur de panier.
export default function Header() {
  const { totalItems } = useCart();
  const { user, logout, isAuthenticated } = useAuth();
  return (
    <header className={styles.header}>
      <div className="container">
        <div className={styles.topRow}>
          <Link className={styles.brand} href="/">
            Mini Shop
          </Link>
          <nav className={styles.nav}>
            <Link href="/">Accueil</Link>
            <Link href="/products">Tous les produits</Link>
            {isAuthenticated && (
              <Link href="/cart" className={styles.cartLink}>
                Panier {totalItems > 0 && <span className={styles.badge}>{totalItems}</span>}
              </Link>
            )}
            {isAuthenticated ? (
              <>
                <span className={styles.username}>{user?.firstName}</span>
                <button onClick={logout} className={styles.logoutBtn}>
                  Déconnexion
                </button>
              </>
            ) : (
              <Link href="/login">Connexion</Link>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}
