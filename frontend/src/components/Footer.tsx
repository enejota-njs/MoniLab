export function Footer() {
  return (
    <footer className="mt-auto border-t-[1.5px] border-[var(--border)] bg-[rgba(244,241,233,0.85)]">
      <div className="mx-auto flex w-full max-w-[1040px] flex-col items-center justify-between gap-2 px-4 pt-5 pb-16 text-xs text-[var(--ink-soft)] sm:flex-row sm:px-8 sm:py-5">
        <div className="flex items-center gap-1.5">
          <span>© 2026</span>
          <span className="font-serif text-sm font-semibold text-[var(--ink)]">
            MoniLab
          </span>
        </div>

        <p>
          Desenvolvido por{" "}
          <a
            href="https://github.com/enejota-njs"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[var(--ink)] underline underline-offset-4 transition hover:text-[var(--hl-ink)]"
          >
            Nathan Santos
          </a>
        </p>
      </div>
    </footer>
  );
}
