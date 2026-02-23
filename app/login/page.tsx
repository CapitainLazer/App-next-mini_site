import LoginForm from "../components/LoginForm";
import styles from "./page.module.scss";

export const dynamic = "force-dynamic";

export default function LoginPage() {
  return (
    <main className="container">
      <div className={styles.wrapper}>
        <div>
          <h1>Connexion</h1>
          <p className={styles.hint}>
            Utilisez un compte DummyJSON pour tester la connexion.
          </p>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
