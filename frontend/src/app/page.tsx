"use client";

import { useEffect, useMemo, useState } from "react";
import { MonitoringCard } from "@/components/MonitoringCard";
import { apiFetch } from "@/lib/api";
import {
  DAY_OF_WEEK_LABELS,
  DAYS_OF_WEEK_ORDER,
  type DayOfWeek,
  type Monitoring,
  type MonitoringSchedule,
} from "@/types/monilab";

type ModalityFilter = "" | "IN_PERSON" | "REMOTE";

const JS_DAY_TO_ENUM: DayOfWeek[] = [
  "SUNDAY",
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
];

function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

interface ScheduleEntry {
  monitoring: Monitoring;
  schedule: MonitoringSchedule;
}

export default function HomePage() {
  const [monitorings, setMonitorings] = useState<Monitoring[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [selectedDay, setSelectedDay] = useState<"" | DayOfWeek>("");
  const [selectedModality, setSelectedModality] = useState<ModalityFilter>("");
  const [todayDay, setTodayDay] = useState<DayOfWeek | null>(null);

  useEffect(() => {
    setTodayDay(JS_DAY_TO_ENUM[new Date().getDay()]);

    async function loadMonitorings() {
      try {
        setLoading(true);
        setError(null);
        const data = await apiFetch<Monitoring[]>("/monitorings");
        setMonitorings(data);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Não foi possível carregar as monitorias.",
        );
      } finally {
        setLoading(false);
      }
    }

    void loadMonitorings();
  }, []);

  const filteredEntries = useMemo(() => {
    const query = normalizeText(search.trim());

    const entries: ScheduleEntry[] = monitorings.flatMap((monitoring) =>
      (monitoring.schedules ?? []).map((schedule) => ({
        monitoring,
        schedule,
      })),
    );

    return entries
      .filter(({ monitoring, schedule }) => {
        if (selectedDay && schedule.dayOfWeek !== selectedDay) return false;

        const isRemote = monitoring.laboratory?.type === "REMOTE";
        if (selectedModality === "REMOTE" && !isRemote) return false;
        if (selectedModality === "IN_PERSON" && isRemote) return false;

        if (query) {
          const haystack = normalizeText(
            [
              monitoring.subject,
              monitoring.monitor?.name ?? "",
              monitoring.laboratory?.name ?? "",
              monitoring.laboratory?.location ?? "",
              monitoring.customLocation ?? "",
            ].join(" "),
          );
          if (!haystack.includes(query)) return false;
        }

        return true;
      })
      .sort((a, b) => {
        const dayDiff =
          DAYS_OF_WEEK_ORDER.indexOf(a.schedule.dayOfWeek) -
          DAYS_OF_WEEK_ORDER.indexOf(b.schedule.dayOfWeek);
        return dayDiff !== 0
          ? dayDiff
          : a.schedule.startTime.localeCompare(b.schedule.startTime);
      });
  }, [monitorings, search, selectedDay, selectedModality]);

  function resetFilters() {
    setSearch("");
    setSelectedDay("");
    setSelectedModality("");
  }

  return (
    <main className="mx-auto w-full max-w-[1040px] flex-1 px-4 py-9 sm:px-8 sm:py-13">
      {/* Hero */}
      <section className="mb-8">
        <h1 className="text-[32px] font-semibold leading-[1.08] text-[var(--ink)] sm:text-[42px] lg:text-[46px]">
          Ache a monitoria certa, no lugar certo.
        </h1>
        <p className="mt-3 text-base text-[var(--ink-soft)] sm:text-[17px]">
          Consulte os horários semanais de monitoria nos laboratórios e salas da
          UEFS.
        </p>
      </section>

      {/* Filtros */}
      <section className="mb-5 grid grid-cols-1 items-end gap-3.5 rounded-[10px] border-[1.5px] border-[var(--border)] bg-[var(--white)] p-4 sm:p-5 md:grid-cols-[2fr_1fr_auto]">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="home-search"
            className="text-[13.5px] font-semibold text-[var(--ink-soft)]"
          >
            Buscar
          </label>
          <input
            id="home-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Disciplina, monitor ou local…"
            className="w-full rounded-[7px] border-[1.5px] border-[var(--border)] bg-[var(--paper)] px-3 py-2.5 text-[15px] text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:border-[var(--ink)] focus:outline-2 focus:outline-[var(--hl-ink)]"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="home-day"
              className="text-[13.5px] font-semibold text-[var(--ink-soft)]"
            >
              Dia da semana
            </label>
            {todayDay && (
              <button
                type="button"
                onClick={() =>
                  setSelectedDay(selectedDay === todayDay ? "" : todayDay)
                }
                className={`cursor-pointer rounded-full px-2 py-0.5 text-xs font-semibold transition ${
                  selectedDay === todayDay
                    ? "bg-[var(--hl)] text-[var(--hl-ink)]"
                    : "text-[var(--ink-soft)] underline underline-offset-2 hover:text-[var(--ink)]"
                }`}
              >
                Hoje
              </button>
            )}
          </div>
          <select
            id="home-day"
            value={selectedDay}
            onChange={(e) => setSelectedDay(e.target.value as "" | DayOfWeek)}
            className="w-full rounded-[7px] border-[1.5px] border-[var(--border)] bg-[var(--paper)] px-3 py-2.5 text-[15px] text-[var(--ink)] focus:border-[var(--ink)] focus:outline-2 focus:outline-[var(--hl-ink)]"
          >
            <option value="">Qualquer dia</option>
            {DAYS_OF_WEEK_ORDER.map((day) => (
              <option key={day} value={day}>
                {DAY_OF_WEEK_LABELS[day]}
                {day === todayDay ? " (Hoje)" : ""}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-[13.5px] font-semibold text-[var(--ink-soft)]">
            Tipo de local
          </span>
          <div className="inline-flex w-full overflow-hidden rounded-full border-[1.5px] border-[var(--ink)] bg-[var(--paper)] md:w-auto">
            {(
              [
                ["", "Todos"],
                ["IN_PERSON", "Presencial"],
                ["REMOTE", "Remoto"],
              ] as const
            ).map(([value, label], index) => {
              const active = selectedModality === value;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => setSelectedModality(value)}
                  className={`flex-1 cursor-pointer whitespace-nowrap px-3.5 py-2.5 text-[13.5px] font-semibold transition md:flex-none ${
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
      </section>

      {/* Estados: Carregando / Erro / Lista */}
      {loading ? (
        <div className="rounded-[10px] border-[1.5px] border-dashed border-[var(--border)] bg-[var(--white)] p-10 text-center text-sm text-[var(--ink-soft)]">
          Carregando monitorias da UEFS…
        </div>
      ) : error ? (
        <div className="rounded-[10px] border-[1.5px] border-[var(--coral)] bg-[var(--white)] p-6 text-center">
          <p className="font-semibold text-[var(--coral)]">{error}</p>
          <p className="mt-1 text-xs text-[var(--ink-soft)]">
            Verifique se o backend está rodando em http://localhost:3001.
          </p>
        </div>
      ) : (
        <>
          <p className="mb-2 text-[13.5px] text-[var(--ink-soft)]">
            {filteredEntries.length === 1
              ? "1 horário de monitoria encontrado"
              : `${filteredEntries.length} horários de monitoria encontrados`}
          </p>

          {filteredEntries.length === 0 ? (
            <div className="mt-4 rounded-[10px] border-[1.5px] border-dashed border-[var(--border)] bg-[var(--white)] px-6 py-10 text-center">
              <h2 className="text-lg font-semibold text-[var(--ink)]">
                Nenhuma monitoria encontrada
              </h2>
              <p className="mx-auto mt-2 max-w-[390px] text-sm text-[var(--ink-soft)]">
                Tente outro termo, escolha outro dia ou limpe os filtros para
                ver todos os horários cadastrados.
              </p>
              {(search || selectedDay || selectedModality) && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-4 cursor-pointer rounded-full border-[1.5px] border-[var(--ink)] bg-[var(--ink)] px-5 py-2 text-sm font-semibold text-[var(--paper)] shadow-[3px_3px_0_var(--ink)]"
                >
                  Limpar filtros
                </button>
              )}
            </div>
          ) : (
            <div>
              {DAYS_OF_WEEK_ORDER.map((day) => {
                const group = filteredEntries.filter(
                  (entry) => entry.schedule.dayOfWeek === day,
                );
                if (group.length === 0) return null;

                return (
                  <section key={day}>
                    <div className="mb-3 mt-6 flex items-center gap-3">
                      <h2 className="flex items-center gap-2 text-xl font-semibold text-[var(--ink)]">
                        {DAY_OF_WEEK_LABELS[day]}
                        {day === todayDay && (
                          <span className="rounded-full border border-[var(--ink)] bg-[var(--hl)] px-2 py-0.5 font-sans text-[11px] font-bold text-[var(--hl-ink)]">
                            Hoje
                          </span>
                        )}
                      </h2>
                      <span className="h-[1.5px] flex-1 bg-[var(--border)]" />
                      <span className="text-[13px] font-semibold text-[var(--ink-faint)]">
                        {group.length}
                      </span>
                    </div>

                    {group.map(({ monitoring, schedule }) => (
                      <MonitoringCard
                        key={schedule.id}
                        monitoring={monitoring}
                        schedule={schedule}
                        subtitle={`com ${monitoring.monitor?.name ?? "Monitor"}`}
                      />
                    ))}
                  </section>
                );
              })}
            </div>
          )}
        </>
      )}
    </main>
  );
}
