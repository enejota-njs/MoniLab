export function Footer() {
  return (
    <footer className="mt-auto border-t-[1.5px] border-[var(--border)] bg-[rgba(244,241,233,0.85)]">
      <div className="mx-auto flex w-full max-w-[1040px] flex-col items-center justify-between gap-2.5 px-4 pt-5 pb-16 text-xs text-[var(--ink-soft)] sm:flex-row sm:px-8 sm:py-5">
        <div className="flex items-center gap-1.5">
          <span>© 2026</span>
          <span className="font-serif text-sm font-semibold text-[var(--ink)]">
            MoniLab
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
          <span>
            Desenvolvido por{" "}
            <a
              href="https://github.com/enejota-njs"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[var(--ink)] underline underline-offset-4 transition hover:text-[var(--hl-ink)]"
            >
              <svg
                className="h-3.5 w-3.5 shrink-0"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.56-.29-5.25-1.28-5.25-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.06 11.06 0 0 1 5.8 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.43-2.69 5.41-5.26 5.69.41.36.78 1.06.78 2.14 0 1.55-.01 2.8-.01 3.18 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
              </svg>
              Nathan Santos
            </a>
          </span>

          <span aria-hidden="true" className="hidden sm:inline">
            ·
          </span>

          <a
            href="https://github.com/enejota-njs/MoniLab"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-[var(--ink-soft)] underline underline-offset-4 transition hover:text-[var(--ink)]"
          >
            Código-fonte
          </a>
        </div>
      </div>
    </footer>
  );
}
