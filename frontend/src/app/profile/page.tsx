"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";
import { apiFetch, clearToken, getStoredToken, saveToken } from "@/lib/api";
import type { AuthMonitor, AuthResponse } from "@/types/monilab";

export default function ProfilePage() {
  const router = useRouter();

  const [monitor, setMonitor] = useState<AuthMonitor | null>(null);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState("");
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const [toast, setToast] = useState<string | null>(null);

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(null), 3200);
  }

  useEffect(() => {
    async function loadProfile() {
      const token = getStoredToken();
      if (!token) {
        router.replace("/login");
        return;
      }

      try {
        setLoading(true);
        const me = await apiFetch<AuthMonitor>("/auth/me", { auth: true });
        setMonitor(me);
        setName(me.name);
      } catch {
        clearToken();
        router.replace("/login");
      } finally {
        setLoading(false);
      }
    }

    void loadProfile();
  }, [router]);

  async function handleSaveName(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setProfileError(null);

    const trimmed = name.trim();
    if (trimmed.length < 3) {
      setProfileError("O nome deve ter no mínimo 3 caracteres.");
      return;
    }

    try {
      setProfileSaving(true);
      const data = await apiFetch<AuthResponse>("/auth/profile", {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({ name: trimmed }),
      });

      saveToken(data.accessToken);
      setMonitor(data.monitor);
      setName(data.monitor.name);
      window.dispatchEvent(new Event("monilab-auth-updated"));
      showToast("Nome atualizado com sucesso.");
    } catch (err) {
      setProfileError(
        err instanceof Error ? err.message : "Não foi possível atualizar o nome.",
      );
    } finally {
      setProfileSaving(false);
    }
  }

  async function handleChangePassword(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPasswordError(null);

    if (!currentPassword) {
      setPasswordError("Informe sua senha atual.");
      return;
    }

    if (newPassword.length < 6) {
      setPasswordError("A nova senha deve ter no mínimo 6 caracteres.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("A confirmação da nova senha não confere.");
      return;
    }

    try {
      setPasswordSaving(true);
      await apiFetch<{ message: string }>("/auth/password", {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      showToast("Senha alterada com sucesso.");
    } catch (err) {
      setPasswordError(
        err instanceof Error
          ? err.message
          : "Não foi possível alterar a senha.",
      );
    } finally {
      setPasswordSaving(false);
    }
  }

  if (loading || !monitor) {
    return (
      <main className="mx-auto w-full max-w-[680px] flex-1 px-4 py-12 sm:px-8">
        <div className="rounded-[10px] border-[1.5px] border-dashed border-[var(--border)] bg-[var(--white)] p-10 text-center text-sm text-[var(--ink-soft)]">
          Carregando perfil…
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-[680px] flex-1 px-4 py-9 pb-24 sm:px-8 sm:py-13">
      <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[28px] font-semibold leading-tight text-[var(--ink)] sm:text-[34px]">
            Meu perfil
          </h1>
          <p className="mt-1 text-[14.5px] text-[var(--ink-soft)]">
            Atualize seu nome de exibição ou altere sua senha de acesso.
          </p>
        </div>

        <Link
          href="/dashboard"
          className="text-sm font-semibold text-[var(--ink)] underline underline-offset-4"
        >
          ← Voltar ao painel
        </Link>
      </div>

      <div className="space-y-6">
        {/* Card 1: Dados da conta */}
        <section className="rounded-[10px] border-[1.5px] border-[var(--ink)] bg-[var(--white)] p-5 shadow-[4px_4px_0_var(--ink)] sm:p-7">
          <h2 className="text-xl font-semibold text-[var(--ink)]">
            Dados da conta
          </h2>
          <p className="mt-1 mb-5 text-sm text-[var(--ink-soft)]">
            Esse é o nome que aparece para os alunos nas suas monitorias.
          </p>

          <form onSubmit={handleSaveName} className="space-y-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="profile-email"
                className="text-[13.5px] font-semibold text-[var(--ink-soft)]"
              >
                E-mail
              </label>
              <input
                id="profile-email"
                type="email"
                value={monitor.email}
                disabled
                className="w-full cursor-not-allowed rounded-[7px] border-[1.5px] border-[var(--border)] bg-[var(--paper-line)] px-3 py-2.5 text-[15px] text-[var(--ink-soft)]"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="profile-name"
                className="text-[13.5px] font-semibold text-[var(--ink-soft)]"
              >
                Nome completo
              </label>
              <input
                id="profile-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Seu nome completo"
                className="w-full rounded-[7px] border-[1.5px] border-[var(--border)] bg-[var(--paper)] px-3 py-2.5 text-[15px] text-[var(--ink)] focus:border-[var(--ink)] focus:outline-2 focus:outline-[var(--hl-ink)]"
              />
            </div>

            {profileError && (
              <p
                role="alert"
                className="rounded-[7px] border-[1.5px] border-[var(--coral)] bg-[var(--coral-ink)] px-3 py-2 text-[13px] font-semibold text-[var(--coral)]"
              >
                {profileError}
              </p>
            )}

            <button
              type="submit"
              disabled={profileSaving}
              className="cursor-pointer rounded-full border-[1.5px] border-[var(--ink)] bg-[var(--hl)] px-6 py-2.5 text-sm font-semibold text-[var(--hl-ink)] shadow-[3px_3px_0_var(--ink)] transition hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0_var(--ink)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {profileSaving ? "Salvando…" : "Salvar nome"}
            </button>
          </form>
        </section>

        {/* Card 2: Alterar senha */}
        <section className="rounded-[10px] border-[1.5px] border-[var(--ink)] bg-[var(--white)] p-5 shadow-[4px_4px_0_var(--ink)] sm:p-7">
          <h2 className="text-xl font-semibold text-[var(--ink)]">
            Alterar senha
          </h2>
          <p className="mt-1 mb-5 text-sm text-[var(--ink-soft)]">
            Para sua segurança, confirme a senha atual antes de escolher a nova.
          </p>

          <form onSubmit={handleChangePassword} className="space-y-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="current-password"
                className="text-[13.5px] font-semibold text-[var(--ink-soft)]"
              >
                Senha atual
              </label>
              <input
                id="current-password"
                type="password"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Digite sua senha atual"
                className="w-full rounded-[7px] border-[1.5px] border-[var(--border)] bg-[var(--paper)] px-3 py-2.5 text-[15px] text-[var(--ink)] focus:border-[var(--ink)] focus:outline-2 focus:outline-[var(--hl-ink)]"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="new-password"
                  className="text-[13.5px] font-semibold text-[var(--ink-soft)]"
                >
                  Nova senha
                </label>
                <input
                  id="new-password"
                  type="password"
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Mínimo de 6 caracteres"
                  className="w-full rounded-[7px] border-[1.5px] border-[var(--border)] bg-[var(--paper)] px-3 py-2.5 text-[15px] text-[var(--ink)] focus:border-[var(--ink)] focus:outline-2 focus:outline-[var(--hl-ink)]"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="confirm-password"
                  className="text-[13.5px] font-semibold text-[var(--ink-soft)]"
                >
                  Confirmar nova senha
                </label>
                <input
                  id="confirm-password"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repita a nova senha"
                  className="w-full rounded-[7px] border-[1.5px] border-[var(--border)] bg-[var(--paper)] px-3 py-2.5 text-[15px] text-[var(--ink)] focus:border-[var(--ink)] focus:outline-2 focus:outline-[var(--hl-ink)]"
                />
              </div>
            </div>

            {passwordError && (
              <p
                role="alert"
                className="rounded-[7px] border-[1.5px] border-[var(--coral)] bg-[var(--coral-ink)] px-3 py-2 text-[13px] font-semibold text-[var(--coral)]"
              >
                {passwordError}
              </p>
            )}

            <button
              type="submit"
              disabled={passwordSaving}
              className="cursor-pointer rounded-full border-[1.5px] border-[var(--ink)] bg-[var(--ink)] px-6 py-2.5 text-sm font-semibold text-[var(--paper)] shadow-[3px_3px_0_var(--ink)] transition hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0_var(--ink)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {passwordSaving ? "Atualizando…" : "Atualizar senha"}
            </button>
          </form>
        </section>
      </div>

      {toast && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-50 max-w-[92vw] -translate-x-1/2 rounded-[9px] border-[1.5px] border-[var(--ink)] bg-[var(--white)] px-4 py-2.5 text-center text-sm font-semibold text-[var(--ink)] shadow-[3px_3px_0_var(--ink)]"
        >
          {toast}
        </div>
      )}
    </main>
  );
}
