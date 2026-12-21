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

interface ScheduleDraft {
  dayOfWeek: DayOfWeek;
  startTime: string;
  endTime: string;
}

interface MonitoringFormModalProps {
  laboratories: Laboratory[];
  initialMonitoring: Monitoring | null;
  onClose: () => void;
  onSaved: (monitoring: Monitoring, isEdit: boolean) => void;
}

const DEFAULT_SCHEDULE: ScheduleDraft = {
  dayOfWeek: "MONDAY",
  startTime: "14:00",
  endTime: "16:00",
};

export function MonitoringFormModal({
  laboratories,
  initialMonitoring,
  onClose,
  onSaved,
}: MonitoringFormModalProps) {
  const isEdit = initialMonitoring !== null;

  const [subject, setSubject] = useState(initialMonitoring?.subject ?? "");
  const [locationMode, setLocationMode] = useState<"list" | "custom">(
    initialMonitoring?.customLocation && !initialMonitoring?.laboratoryId
      ? "custom"
      : "list",
  );
  const [laboratoryId, setLaboratoryId] = useState(
    initialMonitoring?.laboratoryId ?? "",
  );
  const [customLocation, setCustomLocation] = useState(
    initialMonitoring?.customLocation ?? "",
  );
  const [schedules, setSchedules] = useState<ScheduleDraft[]>(() => {
    if (initialMonitoring && initialMonitoring.schedules.length > 0) {
      return initialMonitoring.schedules.map((s) => ({
        dayOfWeek: s.dayOfWeek,
        startTime: s.startTime,
        endTime: s.endTime,
      }));
    }
    return [{ ...DEFAULT_SCHEDULE }];
  });

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  function addScheduleRow() {
    const last = schedules[schedules.length - 1] ?? DEFAULT_SCHEDULE;
    setSchedules((prev) => [
      ...prev,
      {
        dayOfWeek: last.dayOfWeek,
        startTime: last.startTime,
        endTime: last.endTime,
      },
    ]);
  }

  function updateScheduleRow(
    index: number,
    field: keyof ScheduleDraft,
    value: string,
  ) {
    setSchedules((prev) =>
      prev.map((item, idx) =>
        idx === index ? { ...item, [field]: value } : item,
      ),
    );
  }

  function removeScheduleRow(index: number) {
    setSchedules((prev) => prev.filter((_, idx) => idx !== index));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const trimmedSubject = subject.trim();
    if (trimmedSubject.length < 3) {
      setError("Informe o nome da disciplina.");
      return;
    }

    if (schedules.length === 0) {
      setError("Adicione pelo menos um horário para a monitoria.");
      return;
    }

    for (const s of schedules) {
      if (!s.startTime || !s.endTime || s.startTime >= s.endTime) {
        setError(
          "Em todos os horários, o início precisa ser anterior ao término.",
        );
        return;
      }
    }

    for (let i = 0; i < schedules.length; i++) {
      for (let j = i + 1; j < schedules.length; j++) {
        const a = schedules[i];
        const b = schedules[j];
        if (
          a.dayOfWeek === b.dayOfWeek &&
          a.startTime < b.endTime &&
          b.startTime < a.endTime
        ) {
          setError(
            `Existem horários sobrepostos em ${DAY_OF_WEEK_LABELS[a.dayOfWeek]}.`,
          );
          return;
        }
      }
    }

    const trimmedCustomLocation = customLocation.trim();

    if (locationMode === "list" && !laboratoryId) {
      setError("Escolha um local da lista (ou mude para 'Digitar outro local').");
      return;
    }

    if (locationMode === "custom" && trimmedCustomLocation.length < 2) {
      setError("Digite o nome do local (ex.: MP55, Biblioteca...).");
      return;
    }

    try {
      setSubmitting(true);

      const payload = {
        subject: trimmedSubject,
        laboratoryId: locationMode === "list" ? laboratoryId : null,
        customLocation: locationMode === "custom" ? trimmedCustomLocation : null,
        schedules,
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
        className="max-h-[92vh] w-full overflow-y-auto rounded-t-2xl border-[1.5px] border-[var(--ink)] bg-[var(--white)] p-5 shadow-[6px_6px_0_var(--ink)] sm:max-h-[calc(100vh-40px)] sm:max-w-[600px] sm:rounded-[10px] sm:p-7"
      >
        <h2 className="text-2xl font-semibold text-[var(--ink)]">
          {isEdit ? "Editar monitoria" : "Nova monitoria"}
        </h2>
        <p className="mt-1 mb-5 text-sm text-[var(--ink-soft)]">
          {isEdit
            ? "Altere a disciplina, o local ou os dias e horários."
            : "Você pode adicionar quantos dias e horários quiser para esta monitoria."}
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

          {/* Lista dinâmica de dias e horários */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13.5px] font-semibold text-[var(--ink-soft)]">
                Dias e horários ({schedules.length})
              </span>
              <button
                type="button"
                onClick={addScheduleRow}
                className="cursor-pointer rounded-full border-[1.5px] border-[var(--ink)] bg-[var(--paper)] px-3 py-1 text-xs font-semibold text-[var(--ink)] transition hover:bg-[var(--hl)] hover:text-[var(--hl-ink)]"
              >
                + Adicionar horário
              </button>
            </div>

            <div className="space-y-2.5">
              {schedules.map((schedule, index) => (
                <div
                  key={index}
                  className="rounded-lg border-[1.5px] border-[var(--border)] bg-[var(--paper)] p-3"
                >
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-[1.4fr_1fr_1fr_auto] sm:items-end">
                    <div className="col-span-2 flex flex-col gap-1 sm:col-span-1">
                      <label
                        htmlFor={`f-day-${index}`}
                        className="text-xs font-semibold text-[var(--ink-soft)]"
                      >
                        Dia da semana
                      </label>
                      <select
                        id={`f-day-${index}`}
                        value={schedule.dayOfWeek}
                        onChange={(e) =>
                          updateScheduleRow(
                            index,
                            "dayOfWeek",
                            e.target.value as DayOfWeek,
                          )
                        }
                        className="w-full rounded-[7px] border-[1.5px] border-[var(--border)] bg-[var(--white)] px-2.5 py-2 text-sm text-[var(--ink)] focus:border-[var(--ink)] focus:outline-2 focus:outline-[var(--hl-ink)]"
                      >
                        {DAYS_OF_WEEK_ORDER.map((day) => (
                          <option key={day} value={day}>
                            {DAY_OF_WEEK_LABELS[day]}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor={`f-start-${index}`}
                        className="text-xs font-semibold text-[var(--ink-soft)]"
                      >
                        Início
                      </label>
                      <input
                        id={`f-start-${index}`}
                        type="time"
                        value={schedule.startTime}
                        onChange={(e) =>
                          updateScheduleRow(index, "startTime", e.target.value)
                        }
                        className="w-full rounded-[7px] border-[1.5px] border-[var(--border)] bg-[var(--white)] px-2.5 py-2 text-sm text-[var(--ink)] focus:border-[var(--ink)] focus:outline-2 focus:outline-[var(--hl-ink)]"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor={`f-end-${index}`}
                        className="text-xs font-semibold text-[var(--ink-soft)]"
                      >
                        Fim
                      </label>
                      <input
                        id={`f-end-${index}`}
                        type="time"
                        value={schedule.endTime}
                        onChange={(e) =>
                          updateScheduleRow(index, "endTime", e.target.value)
                        }
                        className="w-full rounded-[7px] border-[1.5px] border-[var(--border)] bg-[var(--white)] px-2.5 py-2 text-sm text-[var(--ink)] focus:border-[var(--ink)] focus:outline-2 focus:outline-[var(--hl-ink)]"
                      />
                    </div>

                    {schedules.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeScheduleRow(index)}
                        title="Remover este horário"
                        className="col-span-2 cursor-pointer rounded-[7px] border-[1.5px] border-[var(--border)] bg-[var(--white)] px-3 py-2 text-xs font-semibold text-[var(--ink-soft)] transition hover:border-[var(--coral)] hover:text-[var(--coral)] sm:col-span-1"
                      >
                        Remover
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[13.5px] font-semibold text-[var(--ink-soft)]">
                Local
              </span>
              <div className="inline-flex overflow-hidden rounded-full border-[1.5px] border-[var(--ink)] bg-[var(--paper)] text-xs">
                <button
                  type="button"
                  onClick={() => setLocationMode("list")}
                  className={`cursor-pointer px-3 py-1 font-semibold transition ${
                    locationMode === "list"
                      ? "bg-[var(--ink)] text-[var(--paper)]"
                      : "text-[var(--ink-soft)] hover:text-[var(--ink)]"
                  }`}
                >
                  Escolher da lista
                </button>
                <button
                  type="button"
                  onClick={() => setLocationMode("custom")}
                  className={`cursor-pointer border-l-[1.5px] border-[var(--ink)] px-3 py-1 font-semibold transition ${
                    locationMode === "custom"
                      ? "bg-[var(--ink)] text-[var(--paper)]"
                      : "text-[var(--ink-soft)] hover:text-[var(--ink)]"
                  }`}
                >
                  Digitar outro local
                </button>
              </div>
            </div>

            {locationMode === "list" ? (
              <LocationPicker
                laboratories={laboratories}
                selectedId={laboratoryId}
                onSelect={setLaboratoryId}
                hasError={Boolean(error && !laboratoryId)}
              />
            ) : (
              <div className="space-y-1">
                <input
                  id="f-custom-location"
                  type="text"
                  maxLength={120}
                  value={customLocation}
                  onChange={(e) => setCustomLocation(e.target.value)}
                  placeholder="Ex.: MP55, Biblioteca Central, Módulo 4…"
                  className="w-full rounded-[7px] border-[1.5px] border-[var(--border)] bg-[var(--paper)] px-3 py-2.5 text-[15px] text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:border-[var(--ink)] focus:outline-2 focus:outline-[var(--hl-ink)]"
                />
                <p className="text-xs text-[var(--ink-soft)]">
                  Este local aparece apenas nesta monitoria (não altera a lista oficial).
                </p>
              </div>
            )}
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
