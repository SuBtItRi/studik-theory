import Link from "next/link";
import { AuthForm } from "@/components/AuthForm";

export default function RegisterPage() {
  return (
    <>
      <p>
        <Link href="/">← Студик</Link>
      </p>
      <div className="auth-card">
        <h1 className="brand" style={{ fontSize: "1.6rem" }}>
          Регистрация
        </h1>
        <p className="lead">Создай аккаунт, чтобы сохранять прогресс</p>
        <AuthForm mode="register" />
        <p className="muted" style={{ marginTop: 16 }}>
          Уже есть аккаунт? <Link href="/login">Войти</Link>
        </p>
      </div>
    </>
  );
}
