import Link from "next/link";
import { getCategories } from "../lib/dummyjson";
import styles from "./CategoriesMenu.module.scss";

// Composant serveur : menu des catégories dans la page.
export default async function CategoriesMenu({
  currentSlug,
}: {
  currentSlug?: string;
}) {
  const categories = await getCategories();

  return (
    <aside className={styles.menu}>
      <h2>Catégories</h2>
      <ul>
        {categories.map((category) => (
          <li key={category.slug}>
            <Link
              href={`/category/${encodeURIComponent(category.slug)}`}
              className={
                currentSlug === category.slug ? styles.activeLink : undefined
              }
            >
              {category.name}
            </Link>
          </li>
        ))}
      </ul>
    </aside>
  );
}
