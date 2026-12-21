"use client";

import { useMemo, useState } from "react";
import type { Laboratory, LaboratoryType } from "@/types/monilab";

interface LocationPickerProps {
  laboratories: Laboratory[];
  selectedId: string;
  onSelect: (id: string) => void;
  hasError?: boolean;
}

function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function LocationPicker({
  laboratories,
  selectedId,
  onSelect,
  hasError = false,
}: LocationPickerProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"" | LaboratoryType>("");

  const selectedLab = useMemo(
    () => laboratories.find((lab) => lab.id === selectedId) ?? null,
    [laboratories, selectedId],
  );

  const counts = useMemo(() => {
    const labs = laboratories.filter((l) => l.type === "LABORATORY").length;
    const rooms = laboratories.filter((l) => l.type === "CLASSROOM").length;
    const remote = laboratories.filter((l) => l.type === "REMOTE").length;
    return { all: laboratories.length, labs, rooms, remote };
  }, [laboratories]);

  const filtered = useMemo(() => {
    const q = normalizeText(search.trim());

    return laboratories
      .filter((lab) => {
        if (typeFilter && lab.type !== typeFilter) return false;
        if (q) {
          const text = normalizeText(`${lab.name} ${lab.location ?? ""}`);
          if (!text.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.type === "REMOTE" && b.type !== "REMOTE") return -1;
        if (b.type === "REMOTE" && a.type !== "REMOTE") return 1;
        return 0;
      });
  }, [laboratories, search, typeFilter]);

  function handlePick(id: string) {
    onSelect(id);
    setOpen(false);
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className={`flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-[7px] border-[1.5px] bg-[var(--paper)] px-3 py-2.5 text-left text-[15px] text-[var(--ink)] transition hover:border-[var(--ink)] ${
          hasError ? "border-[var(--coral)]" : "border-[var(--border)]"
        }`}
      >
        {selectedLab ? (
          <span className="min-w-0">
            <strong className="block truncate font-semibold">
              {selectedLab.name}
            </strong>
            <small className="block text-xs text-[var(--ink-soft)]">
              {selectedLab.type === "LABORATORY"
                ? "Laboratório"
                : selectedLab.type === "REMOTE"
                  ? "Atendimento online"
                  : selectedLab.location ?? "Sala de aula"}
            </small>
          </span>
        ) : (
          <span className="text-[var(--ink-faint)]">
            Escolher local da UEFS…
          </span>
        )}
        <svg
          className={`h-4 w-4 shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div className="mt-2 overflow-hidden rounded-lg border-[1.5px] border-[var(--ink)] bg-[var(--white)]">
          <div className="flex flex-col gap-2.5 border-b-[1.5px] border-[var(--paper-line)] bg-[var(--paper)] p-2.5">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Buscar entre os ${counts.all} locais…`}
              autoFocus
              className="w-full rounded-[7px] border-[1.5px] border-[var(--border)] bg-[var(--white)] px-3 py-2 text-sm text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:border-[var(--ink)] focus:outline-none"
            />

            <div className="inline-flex w-full overflow-hidden rounded-full border-[1.5px] border-[var(--ink)] bg-[var(--white)] sm:w-auto sm:self-start">
              {(
                [
                  ["", `Todos (${counts.all})`],
                  ["LABORATORY", `Labs (${counts.labs})`],
                  ["CLASSROOM", `Salas (${counts.rooms})`],
                  ["REMOTE", "Remoto"],
                ] as const
              ).map(([value, label], index) => {
                const active = typeFilter === value;
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setTypeFilter(value)}
                    className={`flex-1 cursor-pointer whitespace-nowrap px-3 py-1.5 text-xs font-semibold transition sm:flex-none ${
                      index > 0 ? "border-l-[1.5px] border-[var(--ink)]" : ""
                    } ${
                      active
                        ? "bg-[var(--ink)] text-[var(--paper)]"
                        : "text-[var(--ink-soft)] hover:text-[var(--ink)]"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="max-h-[230px] overflow-y-auto">
            {filtered.length === 0 ? (
              <p className="px-4 py-6 text-center text-sm text-[var(--ink-soft)]">
                Nenhum local com esse nome. Confira a grafia ou mude o filtro.
              </p>
            ) : (
              filtered.map((lab) => {
                const isSelected = lab.id === selectedId;
                const isLab = lab.type === "LABORATORY";
                const isRemote = lab.type === "REMOTE";
                const subtitleText = isLab
                  ? "Laboratório · UEFS"
                  : isRemote
                    ? "Atendimento online"
                    : lab.location ?? "UEFS";
                const badgeStyle = isLab
                  ? "bg-[var(--coral)] text-[var(--coral-ink)]"
                  : isRemote
                    ? "bg-[var(--ink)] text-[var(--paper)]"
                    : "bg-[var(--teal)] text-[var(--teal-ink)]";
                const badgeLabel = isLab ? "Lab" : isRemote ? "Remoto" : "Sala";
                return (
                  <button
                    key={lab.id}
                    type="button"
                    onClick={() => handlePick(lab.id)}
                    className={`flex w-full cursor-pointer items-center justify-between gap-2.5 border-b border-[var(--paper-line)] px-3 py-2.5 text-left transition hover:bg-[var(--paper)] ${
                      isSelected ? "bg-[#fbf1c7]" : ""
                    }`}
                  >
                    <span className="min-w-0">
                      <strong className="block text-sm font-semibold text-[var(--ink)]">
                        {lab.name}
                      </strong>
                      <small className="text-xs text-[var(--ink-soft)]">
                        {subtitleText}
                      </small>
                    </span>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${badgeStyle}`}
                    >
                      {badgeLabel}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}