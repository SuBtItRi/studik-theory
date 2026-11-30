import Link from "next/link";
import { AuthForm } from "@/components/AuthForm";

export default function LoginPage() {
  return (
    <>
      <p>
        <Link href="/">← Студик</Link>
      </p>
      <div className="auth-card">
        <h1 className="brand" style={{ fontSize: "1.6rem" }}>
          Вход
        </h1>
        <p className="lead">Отдельный аккаунт сайта · email и пароль</p>
        <AuthForm mode="login" />
        <p className="muted" style={{ marginTop: 16 }}>
          Нет аккаунта? <Link href="/register">Зарегистрироваться</Link>
        </p>
      </div>
    </>
  );
}
