"use client";

import { type FormEvent, useEffect, useState } from "react";
import { LocationPicker } from "@/components/LocationPicker";
import { apiFetch } from "@/lib/api";
import {
  DAY_OF_WEEK_LABELS,
  DAYS_OF_WEEK_ORDER,
  type DayOfWeek,
  type Laboratory,
  type Monitoring,
} from "@/types/monilab";

interface MonitoringFormModalProps {
  laboratories: Laboratory[];
  initialMonitoring: Monitoring | null;
  onClose: () => void;
  onSaved: (monitoring: Monitoring, isEdit: boolean) => void;
}

export function MonitoringFormModal({
  laboratories,
  initialMonitoring,
  onClose,
  onSaved,
}: MonitoringFormModalProps) {
  const isEdit = initialMonitoring !== null;

  const [subject, setSubject] = useState(initialMonitoring?.subject ?? "");
  const [dayOfWeek, setDayOfWeek] = useState<DayOfWeek>(
    initialMonitoring?.dayOfWeek ?? "MONDAY",
  );
  const [startTime, setStartTime] = useState(
    initialMonitoring?.startTime ?? "14:00",
  );
  const [endTime, setEndTime] = useState(initialMonitoring?.endTime ?? "16:00");
  const [laboratoryId, setLaboratoryId] = useState(
    initialMonitoring?.laboratoryId ?? "",
  );

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const trimmedSubject = subject.trim();
    if (trimmedSubject.length < 3) {
      setError("Informe o nome da disciplina.");
      return;
    }

    if (!startTime || !endTime || startTime >= endTime) {
      setError("O horário de início precisa ser anterior ao horário de término.");
      return;
    }

    if (!laboratoryId) {
      setError("Escolha um laboratório ou sala da lista.");
      return;
    }

    try {
      setSubmitting(true);

      const payload = {
        subject: trimmedSubject,
        dayOfWeek,
        startTime,
        endTime,
        laboratoryId,
      };

      const saved = isEdit
        ? await apiFetch<Monitoring>(`/monitorings/${initialMonitoring.id}`, {
            method: "PATCH",
            auth: true,
            body: JSON.stringify(payload),
          })
        : await apiFetch<Monitoring>("/monitorings", {
            method: "POST",
            auth: true,
            body: JSON.stringify(payload),
          });

      onSaved(saved, isEdit);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Não foi possível salvar a monitoria.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[rgba(27,32,56,0.45)] p-0 sm:items-center sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="max-h-[92vh] w-full overflow-y-auto rounded-t-2xl border-[1.5px] border-[var(--ink)] bg-[var(--white)] p-5 shadow-[6px_6px_0_var(--ink)] sm:max-h-[calc(100vh-40px)] sm:max-w-[560px] sm:rounded-[10px] sm:p-7"
      >
        <h2 className="text-2xl font-semibold text-[var(--ink)]">
          {isEdit ? "Editar monitoria" : "Nova monitoria"}
        </h2>
        <p className="mt-1 mb-5 text-sm text-[var(--ink-soft)]">
          {isEdit
            ? "Altere o que for preciso e salve."
            : "Os alunos verão este horário toda semana na consulta pública."}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="f-subject"
              className="text-[13.5px] font-semibold text-[var(--ink-soft)]"
            >
              Disciplina
            </label>
            <input
              id="f-subject"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Ex.: Estruturas de Dados"
              className="w-full rounded-[7px] border-[1.5px] border-[var(--border)] bg-[var(--paper)] px-3 py-2.5 text-[15px] text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:border-[var(--ink)] focus:outline-2 focus:outline-[var(--hl-ink)]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-[1.4fr_1fr_1fr]">
            <div className="col-span-2 flex flex-col gap-1.5 sm:col-span-1">
              <label
                htmlFor="f-day"
                className="text-[13.5px] font-semibold text-[var(--ink-soft)]"
              >
                Dia da semana
              </label>
              <select
                id="f-day"
                value={dayOfWeek}
                onChange={(e) => setDayOfWeek(e.target.value as DayOfWeek)}
                className="w-full rounded-[7px] border-[1.5px] border-[var(--border)] bg-[var(--paper)] px-3 py-2.5 text-[15px] text-[var(--ink)] focus:border-[var(--ink)] focus:outline-2 focus:outline-[var(--hl-ink)]"
              >
                {DAYS_OF_WEEK_ORDER.map((day) => (
                  <option key={day} value={day}>
                    {DAY_OF_WEEK_LABELS[day]}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="f-start"
                className="text-[13.5px] font-semibold text-[var(--ink-soft)]"
              >
                Início
              </label>
              <input
                id="f-start"
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full rounded-[7px] border-[1.5px] border-[var(--border)] bg-[var(--paper)] px-3 py-2.5 text-[15px] text-[var(--ink)] focus:border-[var(--ink)] focus:outline-2 focus:outline-[var(--hl-ink)]"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="f-end"
                className="text-[13.5px] font-semibold text-[var(--ink-soft)]"
              >
                Fim
              </label>
              <input
                id="f-end"
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full rounded-[7px] border-[1.5px] border-[var(--border)] bg-[var(--paper)] px-3 py-2.5 text-[15px] text-[var(--ink)] focus:border-[var(--ink)] focus:outline-2 focus:outline-[var(--hl-ink)]"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-[13.5px] font-semibold text-[var(--ink-soft)]">
              Local
            </span>
            <LocationPicker
              laboratories={laboratories}
              selectedId={laboratoryId}
              onSelect={setLaboratoryId}
              hasError={Boolean(error && !laboratoryId)}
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

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="cursor-pointer rounded-full border-[1.5px] border-[var(--ink)] bg-[var(--hl)] px-6 py-2.5 text-[15px] font-semibold text-[var(--hl-ink)] shadow-[3px_3px_0_var(--ink)] transition hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0_var(--ink)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting
                ? "Salvando…"
                : isEdit
                  ? "Salvar alterações"
                  : "Salvar monitoria"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-full border-[1.5px] border-[var(--ink)] bg-transparent px-5 py-2.5 text-[15px] font-semibold text-[var(--ink)] transition hover:bg-[var(--paper-line)]"
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}