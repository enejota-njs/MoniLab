"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";
import { apiFetch, getStoredToken, saveToken } from "@/lib/api";
import type { AuthMonitor, AuthResponse } from "@/types/monilab";

type AuthMode = "login" | "register";

export default function LoginPage() {
  const router = useRouter();

  const [mode, setMode] = useState<AuthMode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) return;

    apiFetch<AuthMonitor>("/auth/me", { auth: true })
      .then(() => router.replace("/dashboard"))
      .catch(() => {
        // token inválido ou expirado: mantém na tela de login
      });
  }, [router]);

  function switchMode(nextMode: AuthMode) {
    setMode(nextMode);
    setError(null);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (mode === "register" && trimmedName.length < 3) {
      setError("Informe seu nome completo.");
      return;
    }

    if (!trimmedEmail) {
      setError("Informe um e-mail válido.");
      return;
    }

    if (mode === "register" && password.length < 6) {
      setError("A senha precisa ter pelo menos 6 caracteres.");
      return;
    }

    try {
      setSubmitting(true);

      const endpoint = mode === "register" ? "/auth/register" : "/auth/login";
      const body =
        mode === "register"
          ? { name: trimmedName, email: trimmedEmail, password }
          : { email: trimmedEmail, password };

      const response = await apiFetch<AuthResponse>(endpoint, {
        method: "POST",
        body: JSON.stringify(body),
      });

      saveToken(response.accessToken);
      router.push("/dashboard");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Não foi possível concluir a autenticação.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  const isRegister = mode === "register";

  return (
    <main className="mx-auto w-full max-w-[480px] flex-1 px-4 py-10 sm:px-6 sm:py-14">
      <h1 className="text-[28px] font-semibold leading-tight text-[var(--ink)] sm:text-[30px]">
        {isRegister ? "Criar conta de monitor" : "Entrar como monitor"}
      </h1>
      <p className="mt-1.5 mb-6 text-[14.5px] text-[var(--ink-soft)]">
        {isRegister
          ? "É rápido. Só precisa de nome, e-mail e senha."
          : "Acesse o painel para gerenciar seus horários de monitoria."}
      </p>

      <div className="rounded-[10px] border-[1.5px] border-[var(--ink)] bg-[var(--white)] p-6 shadow-[4px_4px_0_var(--ink)] sm:p-8">
        {/* Abas Entrar / Criar conta */}
        <div className="mb-6 flex border-b-[1.5px] border-[var(--border)]">
          <button
            type="button"
            onClick={() => switchMode("login")}
            className={`-mb-[1.5px] flex-1 cursor-pointer border-b-[2.5px] py-2.5 text-[15px] font-semibold transition ${
              !isRegister
                ? "border-[var(--hl-ink)] text-[var(--ink)]"
                : "border-transparent text-[var(--ink-faint)] hover:text-[var(--ink)]"
            }`}
          >
            Entrar
          </button>
          <button
            type="button"
            onClick={() => switchMode("register")}
            className={`-mb-[1.5px] flex-1 cursor-pointer border-b-[2.5px] py-2.5 text-[15px] font-semibold transition ${
              isRegister
                ? "border-[var(--hl-ink)] text-[var(--ink)]"
                : "border-transparent text-[var(--ink-faint)] hover:text-[var(--ink)]"
            }`}
          >
            Criar conta
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="auth-name"
                className="text-[13.5px] font-semibold text-[var(--ink-soft)]"
              >
                Nome completo
              </label>
              <input
                id="auth-name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Como os alunos vão te encontrar"
                className="w-full rounded-[7px] border-[1.5px] border-[var(--border)] bg-[var(--paper)] px-3 py-2.5 text-[15px] text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:border-[var(--ink)] focus:outline-2 focus:outline-[var(--hl-ink)]"
              />
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="auth-email"
              className="text-[13.5px] font-semibold text-[var(--ink-soft)]"
            >
              E-mail
            </label>
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seunome@uefs.br"
              className="w-full rounded-[7px] border-[1.5px] border-[var(--border)] bg-[var(--paper)] px-3 py-2.5 text-[15px] text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:border-[var(--ink)] focus:outline-2 focus:outline-[var(--hl-ink)]"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="auth-password"
              className="text-[13.5px] font-semibold text-[var(--ink-soft)]"
            >
              Senha
            </label>
            <input
              id="auth-password"
              type="password"
              autoComplete={isRegister ? "new-password" : "current-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mínimo de 6 caracteres"
              className="w-full rounded-[7px] border-[1.5px] border-[var(--border)] bg-[var(--paper)] px-3 py-2.5 text-[15px] text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:border-[var(--ink)] focus:outline-2 focus:outline-[var(--hl-ink)]"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-[7px] border-[1.5px] border-[var(--coral)] bg-[var(--coral-ink)] px-3 py-2 text-[13px] font-semibold text-[var(--coral)]"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full cursor-pointer rounded-full border-[1.5px] border-[var(--ink)] bg-[var(--hl)] px-5 py-3 text-[15px] font-semibold text-[var(--hl-ink)] shadow-[3px_3px_0_var(--ink)] transition hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0_var(--ink)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting
              ? isRegister
                ? "Criando conta…"
                : "Entrando…"
              : isRegister
                ? "Criar conta"
                : "Entrar"}
          </button>
        </form>
      </div>
    </main>
  );
}