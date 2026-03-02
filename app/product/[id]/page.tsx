import Image from "next/image";
import { notFound } from "next/navigation";
import AddToCartButton from "../../components/AddToCartButton";
import { getProductById } from "../../lib/dummyjson";
import styles from "./page.module.scss";

export const dynamic = "force-dynamic";

type ProductPageProps = {
  params: Promise<{ id: string }>;
};

export default async function ProductPage({ params }: ProductPageProps) {
  const { id } = await params;
  let product;

  try {
    product = await getProductById(id);
  } catch {
    notFound();
  }

  return (
    <main className="container">
      <div className={styles.wrapper}>
        <section className={styles.gallery}>
          <div className={styles.mainImage}>
            <Image
              src={product.thumbnail}
              alt={product.title}
              width={520}
              height={420}
              sizes="(max-width: 900px) 100vw, 520px"
            />
          </div>
          <div className={styles.thumbList}>
            {product.images.slice(0, 6).map((img) => (
              <Image
                key={img}
                src={img}
                alt={product.title}
                width={120}
                height={120}
                sizes="120px"
              />
            ))}
          </div>
        </section>

        <section className={styles.details}>
          <h1>{product.title}</h1>
          <div className={styles.rating}>
            <span className={styles.stars}>
              {'⭐'.repeat(Math.round(product.rating))}
            </span>
            <span className={styles.ratingValue}>
              {product.rating.toFixed(1)} / 5
            </span>
          </div>
          <p className={styles.description}>{product.description}</p>
          <p className={styles.price}>{product.price} €</p>
          <div className={styles.meta}>
            <span>Stock : {product.stock} unités</span>
            <span>
              Catégorie :{" "}
              <a href={`/category/${encodeURIComponent(product.category)}`}>
                {product.category}
              </a>
            </span>
            {product.brand && <span>Marque : {product.brand}</span>}
          </div>
          <AddToCartButton product={product} />
        </section>
      </div>
    </main>
  );
}
