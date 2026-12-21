"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";
import { apiFetch, getStoredToken, saveToken } from "@/lib/api";
import type {
  AuthMonitor,
  AuthResponse,
  RegisterResponse,
} from "@/types/monilab";

type AuthView = "login" | "register" | "verify" | "forgot" | "reset";

export default function LoginPage() {
  const router = useRouter();

  const [view, setView] = useState<AuthView>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [needsVerificationHint, setNeedsVerificationHint] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) return;

    apiFetch<AuthMonitor>("/auth/me", { auth: true })
      .then(() => router.replace("/dashboard"))
      .catch(() => {
        // token inválido ou expirado: mantém na tela de login
      });
  }, [router]);

  function goToView(nextView: AuthView, keepInfo = false) {
    setView(nextView);
    setError(null);
    setNeedsVerificationHint(false);
    if (!keepInfo) setInfo(null);
  }

  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setNeedsVerificationHint(false);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError("Informe seu e-mail e sua senha.");
      return;
    }

    try {
      setSubmitting(true);
      const response = await apiFetch<AuthResponse>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: trimmedEmail, password }),
      });

      saveToken(response.accessToken);
      window.dispatchEvent(new Event("monilab-auth-updated"));
      router.push("/dashboard");
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Não foi possível entrar na conta.";
      setError(message);

      if (message.toLowerCase().includes("não verificado")) {
        setNeedsVerificationHint(true);
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRegister(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setInfo(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 3) {
      setError("Informe seu nome completo.");
      return;
    }

    if (!trimmedEmail) {
      setError("Informe um e-mail válido.");
      return;
    }

    if (password.length < 6) {
      setError("A senha precisa ter pelo menos 6 caracteres.");
      return;
    }

    try {
      setSubmitting(true);
      const response = await apiFetch<RegisterResponse>("/auth/register", {
        method: "POST",
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          password,
        }),
      });

      setEmail(response.email);
      setCode("");
      setInfo(response.message);
      goToView("verify", true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Não foi possível criar a conta.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleVerifyEmail(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const cleanedCode = code.replace(/\D/g, "");
    if (cleanedCode.length !== 6) {
      setError("Digite os 6 dígitos do código enviado para seu e-mail.");
      return;
    }

    try {
      setSubmitting(true);
      const response = await apiFetch<AuthResponse>("/auth/verify-email", {
        method: "POST",
        body: JSON.stringify({
          email: email.trim(),
          code: cleanedCode,
        }),
      });

      saveToken(response.accessToken);
      window.dispatchEvent(new Event("monilab-auth-updated"));
      router.push("/dashboard");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Não foi possível confirmar o código.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResendVerification() {
    setError(null);
    setInfo(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError("Informe seu e-mail para reenviar o código.");
      return;
    }

    try {
      setResending(true);
      const response = await apiFetch<{ message: string }>(
        "/auth/resend-verification",
        {
          method: "POST",
          body: JSON.stringify({ email: trimmedEmail }),
        },
      );

      setInfo(response.message);
      if (view !== "verify") {
        setCode("");
        goToView("verify", true);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Não foi possível reenviar o código.",
      );
    } finally {
      setResending(false);
    }
  }

  async function handleForgotPassword(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setInfo(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError("Informe o e-mail da sua conta.");
      return;
    }

    try {
      setSubmitting(true);
      const response = await apiFetch<{ message: string }>(
        "/auth/forgot-password",
        {
          method: "POST",
          body: JSON.stringify({ email: trimmedEmail }),
        },
      );

      setCode("");
      setNewPassword("");
      setConfirmNewPassword("");
      setInfo(response.message);
      goToView("reset", true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Não foi possível enviar o código de recuperação.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResetPassword(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const cleanedCode = code.replace(/\D/g, "");
    if (cleanedCode.length !== 6) {
      setError("Digite os 6 dígitos do código recebido no e-mail.");
      return;
    }

    if (newPassword.length < 6) {
      setError("A nova senha precisa ter no mínimo 6 caracteres.");
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setError("A confirmação da nova senha não confere.");
      return;
    }

    try {
      setSubmitting(true);
      const response = await apiFetch<{ message: string }>(
        "/auth/reset-password",
        {
          method: "POST",
          body: JSON.stringify({
            email: email.trim(),
            code: cleanedCode,
            newPassword,
          }),
        },
      );

      setPassword("");
      setCode("");
      setNewPassword("");
      setConfirmNewPassword("");
      setInfo(response.message);
      goToView("login", true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Não foi possível redefinir a senha.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  const titles: Record<AuthView, { h1: string; sub: string }> = {
    login: {
      h1: "Entrar como monitor",
      sub: "Acesse o painel para gerenciar seus horários de monitoria.",
    },
    register: {
      h1: "Criar conta de monitor",
      sub: "Enviaremos um código de 6 dígitos para confirmar seu e-mail.",
    },
    verify: {
      h1: "Confirmar e-mail",
      sub: "Digite o código de 6 dígitos enviado para o seu e-mail.",
    },
    forgot: {
      h1: "Recuperar senha",
      sub: "Informe seu e-mail para receber um código de redefinição.",
    },
    reset: {
      h1: "Definir nova senha",
      sub: "Informe o código recebido no e-mail e escolha sua nova senha.",
    },
  };

  return (
    <main className="mx-auto w-full max-w-[480px] flex-1 px-4 py-10 sm:px-6 sm:py-14">
      <h1 className="text-[28px] font-semibold leading-tight text-[var(--ink)] sm:text-[30px]">
        {titles[view].h1}
      </h1>
      <p className="mt-1.5 mb-6 text-[14.5px] text-[var(--ink-soft)]">
        {titles[view].sub}
      </p>

      <div className="rounded-[10px] border-[1.5px] border-[var(--ink)] bg-[var(--white)] p-6 shadow-[4px_4px_0_var(--ink)] sm:p-8">
        {/* Abas Entrar / Criar conta (apenas nos modos principais) */}
        {(view === "login" || view === "register") && (
          <div className="mb-6 flex border-b-[1.5px] border-[var(--border)]">
            <button
              type="button"
              onClick={() => goToView("login")}
              className={`-mb-[1.5px] flex-1 cursor-pointer border-b-[2.5px] py-2.5 text-[15px] font-semibold transition ${
                view === "login"
                  ? "border-[var(--hl-ink)] text-[var(--ink)]"
                  : "border-transparent text-[var(--ink-faint)] hover:text-[var(--ink)]"
              }`}
            >
              Entrar
            </button>
            <button
              type="button"
              onClick={() => goToView("register")}
              className={`-mb-[1.5px] flex-1 cursor-pointer border-b-[2.5px] py-2.5 text-[15px] font-semibold transition ${
                view === "register"
                  ? "border-[var(--hl-ink)] text-[var(--ink)]"
                  : "border-transparent text-[var(--ink-faint)] hover:text-[var(--ink)]"
              }`}
            >
              Criar conta
            </button>
          </div>
        )}

        {info && (
          <p
            role="status"
            className="mb-4 rounded-[7px] border-[1.5px] border-[var(--teal)] bg-[var(--teal-ink)] px-3 py-2.5 text-[13px] font-semibold text-[var(--teal)]"
          >
            {info}
          </p>
        )}

        {/* ==================== MODO: LOGIN ==================== */}
        {view === "login" && (
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="login-email"
                className="text-[13.5px] font-semibold text-[var(--ink-soft)]"
              >
                E-mail
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seunome@uefs.br"
                className="w-full rounded-[7px] border-[1.5px] border-[var(--border)] bg-[var(--paper)] px-3 py-2.5 text-[15px] text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:border-[var(--ink)] focus:outline-2 focus:outline-[var(--hl-ink)]"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="login-password"
                  className="text-[13.5px] font-semibold text-[var(--ink-soft)]"
                >
                  Senha
                </label>
                <button
                  type="button"
                  onClick={() => goToView("forgot")}
                  className="cursor-pointer text-xs font-semibold text-[var(--ink-soft)] underline underline-offset-2 hover:text-[var(--ink)]"
                >
                  Esqueci minha senha
                </button>
              </div>
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Sua senha"
                className="w-full rounded-[7px] border-[1.5px] border-[var(--border)] bg-[var(--paper)] px-3 py-2.5 text-[15px] text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:border-[var(--ink)] focus:outline-2 focus:outline-[var(--hl-ink)]"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="space-y-2 rounded-[7px] border-[1.5px] border-[var(--coral)] bg-[var(--coral-ink)] px-3 py-2.5 text-[13px] font-semibold text-[var(--coral)]"
              >
                <p>{error}</p>
                {needsVerificationHint && (
                  <div className="flex flex-wrap gap-3 pt-1 text-xs">
                    <button
                      type="button"
                      onClick={() => goToView("verify")}
                      className="cursor-pointer font-bold text-[var(--ink)] underline underline-offset-2"
                    >
                      Já tenho o código
                    </button>
                    <button
                      type="button"
                      disabled={resending}
                      onClick={handleResendVerification}
                      className="cursor-pointer font-bold text-[var(--ink)] underline underline-offset-2 disabled:opacity-50"
                    >
                      {resending ? "Reenviando…" : "Reenviar código"}
                    </button>
                  </div>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full cursor-pointer rounded-full border-[1.5px] border-[var(--ink)] bg-[var(--hl)] px-5 py-3 text-[15px] font-semibold text-[var(--hl-ink)] shadow-[3px_3px_0_var(--ink)] transition hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0_var(--ink)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Entrando…" : "Entrar"}
            </button>
          </form>
        )}

        {/* ==================== MODO: REGISTER ==================== */}
        {view === "register" && (
          <form onSubmit={handleRegister} className="space-y-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="reg-name"
                className="text-[13.5px] font-semibold text-[var(--ink-soft)]"
              >
                Nome completo
              </label>
              <input
                id="reg-name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Como os alunos vão te encontrar"
                className="w-full rounded-[7px] border-[1.5px] border-[var(--border)] bg-[var(--paper)] px-3 py-2.5 text-[15px] text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:border-[var(--ink)] focus:outline-2 focus:outline-[var(--hl-ink)]"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="reg-email"
                className="text-[13.5px] font-semibold text-[var(--ink-soft)]"
              >
                E-mail
              </label>
              <input
                id="reg-email"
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
                htmlFor="reg-password"
                className="text-[13.5px] font-semibold text-[var(--ink-soft)]"
              >
                Senha
              </label>
              <input
                id="reg-password"
                type="password"
                autoComplete="new-password"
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
              {submitting ? "Enviando código…" : "Criar conta e enviar código"}
            </button>
          </form>
        )}

        {/* ==================== MODO: VERIFY EMAIL ==================== */}
        {view === "verify" && (
          <form onSubmit={handleVerifyEmail} className="space-y-4">
            <div className="rounded-[7px] border-[1.5px] border-[var(--border)] bg-[var(--paper)] px-3 py-2 text-xs text-[var(--ink-soft)]">
              E-mail:{" "}
              <strong className="font-semibold text-[var(--ink)]">
                {email}
              </strong>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="verify-code"
                className="text-[13.5px] font-semibold text-[var(--ink-soft)]"
              >
                Código de 6 dígitos
              </label>
              <input
                id="verify-code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                placeholder="000000"
                className="w-full rounded-[7px] border-[1.5px] border-[var(--border)] bg-[var(--paper)] px-3 py-3 text-center font-mono text-2xl font-bold tracking-[0.4em] text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:border-[var(--ink)] focus:outline-2 focus:outline-[var(--hl-ink)]"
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
              {submitting ? "Verificando…" : "Confirmar e-mail e entrar"}
            </button>

            <div className="flex items-center justify-between pt-2 text-xs">
              <button
                type="button"
                disabled={resending}
                onClick={handleResendVerification}
                className="cursor-pointer font-semibold text-[var(--ink)] underline underline-offset-2 disabled:opacity-50"
              >
                {resending ? "Reenviando…" : "Reenviar código"}
              </button>
              <button
                type="button"
                onClick={() => goToView("login")}
                className="cursor-pointer font-semibold text-[var(--ink-soft)] underline underline-offset-2 hover:text-[var(--ink)]"
              >
                Voltar ao login
              </button>
            </div>
          </form>
        )}

        {/* ==================== MODO: FORGOT PASSWORD ==================== */}
        {view === "forgot" && (
          <form onSubmit={handleForgotPassword} className="space-y-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="forgot-email"
                className="text-[13.5px] font-semibold text-[var(--ink-soft)]"
              >
                E-mail cadastrado
              </label>
              <input
                id="forgot-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seunome@uefs.br"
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
              {submitting ? "Enviando…" : "Enviar código de recuperação"}
            </button>

            <div className="pt-1 text-center text-xs">
              <button
                type="button"
                onClick={() => goToView("login")}
                className="cursor-pointer font-semibold text-[var(--ink-soft)] underline underline-offset-2 hover:text-[var(--ink)]"
              >
                Lembrei a senha — voltar ao login
              </button>
            </div>
          </form>
        )}

        {/* ==================== MODO: RESET PASSWORD ==================== */}
        {view === "reset" && (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div className="rounded-[7px] border-[1.5px] border-[var(--border)] bg-[var(--paper)] px-3 py-2 text-xs text-[var(--ink-soft)]">
              E-mail:{" "}
              <strong className="font-semibold text-[var(--ink)]">
                {email}
              </strong>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="reset-code"
                className="text-[13.5px] font-semibold text-[var(--ink-soft)]"
              >
                Código de 6 dígitos
              </label>
              <input
                id="reset-code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                placeholder="000000"
                className="w-full rounded-[7px] border-[1.5px] border-[var(--border)] bg-[var(--paper)] px-3 py-3 text-center font-mono text-2xl font-bold tracking-[0.4em] text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:border-[var(--ink)] focus:outline-2 focus:outline-[var(--hl-ink)]"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="reset-new-password"
                className="text-[13.5px] font-semibold text-[var(--ink-soft)]"
              >
                Nova senha
              </label>
              <input
                id="reset-new-password"
                type="password"
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Mínimo de 6 caracteres"
                className="w-full rounded-[7px] border-[1.5px] border-[var(--border)] bg-[var(--paper)] px-3 py-2.5 text-[15px] text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:border-[var(--ink)] focus:outline-2 focus:outline-[var(--hl-ink)]"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="reset-confirm-password"
                className="text-[13.5px] font-semibold text-[var(--ink-soft)]"
              >
                Confirmar nova senha
              </label>
              <input
                id="reset-confirm-password"
                type="password"
                autoComplete="new-password"
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                placeholder="Repita a nova senha"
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
              {submitting ? "Salvando…" : "Redefinir senha"}
            </button>

            <div className="pt-1 text-center text-xs">
              <button
                type="button"
                onClick={() => goToView("login")}
                className="cursor-pointer font-semibold text-[var(--ink-soft)] underline underline-offset-2 hover:text-[var(--ink)]"
              >
                Voltar ao login
              </button>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}
