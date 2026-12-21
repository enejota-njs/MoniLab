"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { apiFetch, clearToken, getStoredToken } from "@/lib/api";
import type { AuthMonitor } from "@/types/monilab";

export function Topbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [monitor, setMonitor] = useState<AuthMonitor | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const desktopMenuRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function loadMonitor() {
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
    }

    loadMonitor();
    setMenuOpen(false);

    window.addEventListener("monilab-auth-updated", loadMonitor);
    return () => {
      window.removeEventListener("monilab-auth-updated", loadMonitor);
    };
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;

    function handleClickOutside(e: MouseEvent) {
      const target = e.target as Node;
      const inDesktop = desktopMenuRef.current?.contains(target);
      const inMobile = mobileMenuRef.current?.contains(target);
      if (!inDesktop && !inMobile) {
        setMenuOpen(false);
      }
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setMenuOpen(false);
    }

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  function handleLogout() {
    clearToken();
    setMonitor(null);
    setMenuOpen(false);
    router.push("/");
  }

  const menuItems = monitor ? (
    <div className="w-60 overflow-hidden rounded-[10px] border-[1.5px] border-[var(--ink)] bg-[var(--white)] shadow-[4px_4px_0_var(--ink)]">
      <div className="border-b-[1.5px] border-[var(--paper-line)] bg-[var(--paper)] px-3.5 py-2.5">
        <p className="truncate text-xs font-bold text-[var(--ink)]">
          {monitor.name}
        </p>
        <p className="truncate text-[11.5px] text-[var(--ink-soft)]">
          {monitor.email}
        </p>
      </div>

      <div className="py-1 text-sm">
        <Link
          href="/dashboard"
          onClick={() => setMenuOpen(false)}
          className={`block px-3.5 py-2 font-medium transition hover:bg-[var(--paper)] ${
            pathname === "/dashboard"
              ? "bg-[#fbf1c7] font-semibold text-[var(--ink)]"
              : "text-[var(--ink)]"
          }`}
        >
          Minhas monitorias
        </Link>

        <Link
          href="/profile"
          onClick={() => setMenuOpen(false)}
          className={`block px-3.5 py-2 font-medium transition hover:bg-[var(--paper)] ${
            pathname === "/profile"
              ? "bg-[#fbf1c7] font-semibold text-[var(--ink)]"
              : "text-[var(--ink)]"
          }`}
        >
          Editar perfil e senha
        </Link>

        <Link
          href="/"
          onClick={() => setMenuOpen(false)}
          className={`block px-3.5 py-2 font-medium transition hover:bg-[var(--paper)] ${
            pathname === "/"
              ? "bg-[#fbf1c7] font-semibold text-[var(--ink)]"
              : "text-[var(--ink)]"
          }`}
        >
          Consulta pública
        </Link>
      </div>

      <div className="border-t-[1.5px] border-[var(--paper-line)] py-1">
        <button
          type="button"
          onClick={handleLogout}
          className="block w-full cursor-pointer px-3.5 py-2 text-left text-sm font-semibold text-[var(--coral)] transition hover:bg-[var(--coral-ink)]"
        >
          Sair da conta
        </button>
      </div>
    </div>
  ) : null;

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

              {/* Menu dropdown no Desktop */}
              <div ref={desktopMenuRef} className="relative hidden sm:block">
                <button
                  type="button"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  aria-expanded={menuOpen}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full border-[1.5px] border-[var(--ink)] bg-[var(--white)] px-3.5 py-1.5 text-xs font-semibold text-[var(--ink)] shadow-[2px_2px_0_var(--ink)] transition hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[3px_3px_0_var(--ink)]"
                >
                  <span
                    className="h-2 w-2 rounded-full bg-[#2f9e5b]"
                    aria-hidden="true"
                  />
                  <span className="max-w-[160px] truncate">{monitor.name}</span>
                  <svg
                    className={`h-3.5 w-3.5 transition-transform ${menuOpen ? "rotate-180" : ""}`}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                  >
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </button>

                {menuOpen && (
                  <div className="absolute right-0 mt-2.5 z-40">{menuItems}</div>
                )}
              </div>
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

      {/* Pílula flutuante + Menu no Celular */}
      {monitor && (
        <div
          ref={mobileMenuRef}
          className="fixed right-4 bottom-4 z-30 flex flex-col items-end gap-2 sm:hidden"
        >
          {menuOpen && <div>{menuItems}</div>}

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            className="inline-flex max-w-[78vw] cursor-pointer items-center gap-2 rounded-full border-[1.5px] border-[var(--ink)] bg-[var(--white)] px-3.5 py-2 text-xs font-semibold text-[var(--ink)] shadow-[3px_3px_0_var(--ink)]"
          >
            <span
              className="h-2 w-2 shrink-0 rounded-full bg-[#2f9e5b]"
              aria-hidden="true"
            />
            <span className="truncate">{monitor.name}</span>
            <svg
              className={`h-3.5 w-3.5 shrink-0 transition-transform ${menuOpen ? "rotate-180" : ""}`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
            >
              <path d="M18 15l-6-6-6 6" />
            </svg>
          </button>
        </div>
      )}
    </>
  );
}
