"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { apiFetch, clearToken, getStoredToken } from "@/lib/api";
import type { AuthMonitor } from "@/types/monilab";

export function Topbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [monitor, setMonitor] = useState<AuthMonitor | null>(null);

  useEffect(() => {
    const token = getStoredToken();

    if (!token) {
      setMonitor(null);
      return;
    }

    apiFetch<AuthMonitor>("/auth/me", { auth: true })
      .then((data) => setMonitor(data))
      .catch(() => {
        clearToken();
        setMonitor(null);
      });
  }, [pathname]);

  function handleLogout() {
    clearToken();
    setMonitor(null);
    router.push("/");
  }

  return (
    <>
      <header className="sticky top-0 z-20 flex items-center justify-between border-b-[1.5px] border-[var(--ink)] bg-[rgba(244,241,233,0.93)] px-4 py-3.5 backdrop-blur-sm sm:px-8 sm:py-4">
      <Link
        href="/"
        className="flex items-center gap-2.5 text-[var(--ink)] no-underline"
        aria-label="MoniLab, ir ao início"
      >
        <svg
          className="h-6 w-6 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
        >
          <path d="M4 4.5C4 3.7 4.7 3 5.5 3H16a3 3 0 0 1 3 3v13.5a1 1 0 0 1-1.4.9L14 18.7a2 2 0 0 0-1.7 0L8.4 20.4A1 1 0 0 1 7 19.5V6a2 2 0 0 0-2-2H5.5C4.7 4 4 4.7 4 4.5Z" />
          <path d="M9 8h6M9 11.5h6" />
        </svg>
        <span className="font-serif text-xl font-semibold leading-none">
          MoniLab
        </span>
        <small className="rounded-full border-[1.5px] border-[var(--ink)] bg-[var(--hl)] px-2 py-0.5 text-[11px] font-bold text-[var(--hl-ink)]">
          UEFS
        </small>
      </Link>

      <nav className="flex items-center gap-3 text-sm sm:gap-4">
        {monitor ? (
          <>
            <span className="hidden rounded-full border-[1.5px] border-[var(--border)] bg-[var(--white)] px-3 py-1 text-xs font-semibold text-[var(--ink)] sm:inline-flex">
              {monitor.name}
            </span>

            {pathname === "/dashboard" ? (
              <Link
                href="/"
                className="font-semibold text-[var(--ink)] underline underline-offset-4"
              >
                Ver consulta
              </Link>
            ) : (
              <Link
                href="/dashboard"
                className="font-semibold text-[var(--ink)] underline underline-offset-4"
              >
                Meu painel
              </Link>
            )}

            <button
              type="button"
              onClick={handleLogout}
              className="cursor-pointer font-semibold text-[var(--ink)] underline underline-offset-4"
            >
              Sair
            </button>
          </>
        ) : pathname === "/login" ? (
          <Link
            href="/"
            className="font-semibold text-[var(--ink)] underline underline-offset-4"
          >
            Voltar
          </Link>
        ) : (
          <Link
            href="/login"
            className="rounded-full border-[1.5px] border-[var(--ink)] bg-[var(--hl)] px-4 py-2 text-xs font-semibold text-[var(--hl-ink)] shadow-[3px_3px_0_var(--ink)] transition hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0_var(--ink)] sm:text-sm"
          >
            Área do monitor
          </Link>
        )}
      </nav>
      </header>

      {monitor && (
        <Link
          href="/dashboard"
          className="fixed right-4 bottom-4 z-30 inline-flex max-w-[75vw] items-center gap-2 rounded-full border-[1.5px] border-[var(--ink)] bg-[var(--white)] px-3.5 py-2 text-xs font-semibold text-[var(--ink)] shadow-[3px_3px_0_var(--ink)] sm:hidden"
        >
          <span
            className="h-2 w-2 shrink-0 rounded-full bg-[#2f9e5b]"
            aria-hidden="true"
          />
          <span className="truncate">{monitor.name}</span>
        </Link>
      )}
    </>
  );
}