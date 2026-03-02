import LoginForm from "../components/LoginForm";
import styles from "./page.module.scss";

export default function LoginPage() {
  return (
    <main className="container">
      <div className={styles.wrapper}>
        <div>
          <h1>Connexion</h1>
          <p className={styles.hint}>
            Utilisez un compte DummyJSON pour tester la connexion.
            <br />
            Exemple : emilys / emilyspass
          </p>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
