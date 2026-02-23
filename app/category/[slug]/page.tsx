import ProductCard from "../../components/ProductCard";
import CategoriesMenu from "../../components/CategoriesMenu";
import { getCategories, getProductsByCategory } from "../../lib/dummyjson";
import styles from "./page.module.scss";

export const dynamic = "force-dynamic";

type CategoryPageProps = {
  params: Promise<{ slug: string }>;
};

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const rawSlug = decodeURIComponent(slug).toLowerCase();
  const categoryList = await getCategories();
  const currentCategory = categoryList.find(
    (category) =>
      category.slug.toLowerCase() === rawSlug ||
      category.name.toLowerCase() === rawSlug
  );
  const resolvedSlug = currentCategory?.slug ?? rawSlug;
  const title = currentCategory?.name ?? rawSlug;
  const { products } = await getProductsByCategory(resolvedSlug);

  return (
    <main className="container">
      <div className={styles.layout}>
        <CategoriesMenu currentSlug={resolvedSlug} />
        <section>
          <div className={styles.header}>
            <h1>{title}</h1>
            <p>{products.length} produit(s) dans cette catégorie.</p>
          </div>
          {products.length === 0 ? (
            <p>Aucun produit trouvé pour cette catégorie.</p>
          ) : (
            <div className={styles.grid}>
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
