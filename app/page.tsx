import ProductCard from "./components/ProductCard";
import SearchSection from "./components/SearchSection";
import CategoriesMenu from "./components/CategoriesMenu";
import { getProducts } from "./lib/dummyjson";
import styles from "./page.module.scss";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { products } = await getProducts(10); // Affiche 10 produits populaires à l'accueil

  return (
    <main className={styles.main}>
      <div className={`container ${styles.layout}`}>
        <CategoriesMenu />
        <div className={styles.content}>
          <section className={styles.hero}>
            <h1>Mini Shop</h1>
            <p>
              Découvrez une sélection de produits DummyJSON : navigation par
              catégorie, fiche produit détaillée et recherche instantanée.
            </p>
          </section>

          <section className={styles.section}>
            <h2 className="section-title">Rechercher un produit</h2>
            <SearchSection />
          </section>

          <section className={styles.section}>
            <h2 className="section-title">Produits populaires</h2>
            <div className={styles.grid}>
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
