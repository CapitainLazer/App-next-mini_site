import styles from "./Footer.module.scss";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className="container">
        <p>Mini Shop • Demo Next.js SSR & App Router</p>
      </div>
    </footer>
  );
}
