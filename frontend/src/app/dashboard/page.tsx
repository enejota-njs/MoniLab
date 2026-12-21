"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { MonitoringFormModal } from "@/components/MonitoringFormModal";
import { apiFetch, clearToken, getStoredToken } from "@/lib/api";
import {
  DAY_OF_WEEK_SHORT,
  type AuthMonitor,
  type Laboratory,
  type Monitoring,
} from "@/types/monilab";

export default function DashboardPage() {
  const router = useRouter();

  const [monitor, setMonitor] = useState<AuthMonitor | null>(null);
  const [monitorings, setMonitorings] = useState<Monitoring[]>([]);
  const [laboratories, setLaboratories] = useState<Laboratory[]>([]);
  const [loading, setLoading] = useState(true);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Monitoring | null>(null);
  const [deleting, setDeleting] = useState<Monitoring | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(null), 3200);
  }

  useEffect(() => {
    async function loadDashboard() {
      const token = getStoredToken();
      if (!token) {
        router.replace("/login");
        return;
      }

      try {
        setLoading(true);
        const me = await apiFetch<AuthMonitor>("/auth/me", { auth: true });
        setMonitor(me);

        const [myMonitorings, allLabs] = await Promise.all([
          apiFetch<Monitoring[]>("/monitorings/me", { auth: true }),
          apiFetch<Laboratory[]>("/laboratories"),
        ]);

        setMonitorings(myMonitorings);
        setLaboratories(allLabs);
      } catch {
        clearToken();
        router.replace("/login");
      } finally {
        setLoading(false);
      }
    }

    void loadDashboard();
  }, [router]);

  function openCreateModal() {
    setEditing(null);
    setFormOpen(true);
  }

  function openEditModal(item: Monitoring) {
    setEditing(item);
    setFormOpen(true);
  }

  function handleSaved(saved: Monitoring, isEdit: boolean) {
    if (isEdit) {
      setMonitorings((prev) =>
        prev.map((m) => (m.id === saved.id ? saved : m)),
      );
      showToast("Monitoria atualizada.");
    } else {
      setMonitorings((prev) => [saved, ...prev]);
      showToast("Monitoria cadastrada! Já aparece na consulta pública.");
    }

    setFormOpen(false);
    setEditing(null);
  }

  async function confirmDelete() {
    if (!deleting) return;

    try {
      setDeleteBusy(true);
      await apiFetch<void>(`/monitorings/${deleting.id}`, {
        method: "DELETE",
        auth: true,
      });

      setMonitorings((prev) => prev.filter((m) => m.id !== deleting.id));
      setDeleting(null);
      showToast("Monitoria excluída.");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Erro ao excluir monitoria.",
      );
    } finally {
      setDeleteBusy(false);
    }
  }

  if (loading || !monitor) {
    return (
      <main className="mx-auto w-full max-w-[1040px] flex-1 px-4 py-12 sm:px-8">
        <div className="rounded-[10px] border-[1.5px] border-dashed border-[var(--border)] bg-[var(--white)] p-10 text-center text-sm text-[var(--ink-soft)]">
          Carregando seu painel…
        </div>
      </main>
    );
  }

  const firstName = monitor.name.split(" ")[0];

  return (
    <main className="mx-auto w-full max-w-[1040px] flex-1 px-4 py-9 sm:px-8 sm:py-13">
      {/* Cabeçalho do Painel */}
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-semibold leading-tight text-[var(--ink)] sm:text-[34px]">
            Olá, {firstName}
          </h1>
          <p className="mt-1 text-[14.5px] text-[var(--ink-soft)]">
            {monitorings.length === 0
              ? "Cadastre seus horários para os alunos te encontrarem."
              : `Você tem ${monitorings.length} ${
                  monitorings.length === 1
                    ? "monitoria cadastrada"
                    : "monitorias cadastradas"
                }.`}
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="cursor-pointer rounded-full border-[1.5px] border-[var(--ink)] bg-[var(--hl)] px-5 py-2.5 text-[15px] font-semibold text-[var(--hl-ink)] shadow-[3px_3px_0_var(--ink)] transition hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0_var(--ink)]"
        >
          + Nova monitoria
        </button>
      </div>

      {/* Lista Minhas Monitorias */}
      <h2 className="mb-3.5 text-[21px] font-semibold text-[var(--ink)]">
        Minhas monitorias
      </h2>

      {monitorings.length === 0 ? (
        <div className="rounded-[10px] border-[1.5px] border-dashed border-[var(--border)] bg-[var(--white)] px-6 py-10 text-center">
          <h3 className="text-lg font-semibold text-[var(--ink)]">
            Nenhuma monitoria cadastrada ainda
          </h3>
          <p className="mx-auto mt-2 max-w-[390px] text-sm text-[var(--ink-soft)]">
            Escolha o dia, o horário e o local da UEFS onde você atende.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {monitorings.map((monitoring) => {
            const lab = monitoring.laboratory;
            const badgeStyle =
              lab?.type === "LABORATORY"
                ? "bg-[var(--coral)] text-[var(--coral-ink)]"
                : lab?.type === "REMOTE"
                  ? "bg-[var(--ink)] text-[var(--paper)]"
                  : "bg-[var(--teal)] text-[var(--teal-ink)]";
            const badgeLabel =
              lab?.type === "LABORATORY"
                ? "Laboratório"
                : lab?.type === "REMOTE"
                  ? "Remoto"
                  : "Sala de aula";

            return (
              <article
                key={monitoring.id}
                className="flex flex-wrap items-start justify-between gap-4 rounded-[10px] border-[1.5px] border-[var(--border)] bg-[var(--white)] p-4 transition-colors hover:border-[var(--ink)] sm:flex-nowrap sm:p-5"
              >
                <div className="min-w-0 flex-1 space-y-2.5">
                  <div>
                    <h3 className="text-[18px] font-semibold leading-snug text-[var(--ink)]">
                      {monitoring.subject}
                    </h3>

                    {lab ? (
                      <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[13.5px] text-[var(--ink-soft)]">
                        <span
                          className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${badgeStyle}`}
                        >
                          {badgeLabel}
                        </span>
                        <strong className="font-semibold text-[var(--ink)]">
                          {lab.name}
                        </strong>
                        {lab.location && <span>{lab.location}</span>}
                      </div>
                    ) : (
                      monitoring.customLocation && (
                        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[13.5px] text-[var(--ink-soft)]">
                          <span className="inline-block whitespace-nowrap rounded-full bg-[var(--teal)] px-2.5 py-0.5 text-xs font-semibold text-[var(--teal-ink)]">
                            Presencial
                          </span>
                          <strong className="font-semibold text-[var(--ink)]">
                            {monitoring.customLocation}
                          </strong>
                        </div>
                      )
                    )}
                  </div>

                  {/* Chips de todos os dias e horários desta monitoria */}
                  {monitoring.schedules.length === 0 ? (
                    <p className="text-xs font-medium text-[var(--coral)]">
                      Sem horários cadastrados — clique em Editar para adicionar.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {monitoring.schedules.map((schedule) => (
                        <span
                          key={schedule.id}
                          className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[var(--ink)] bg-[var(--hl)] px-3 py-1 text-xs font-semibold text-[var(--hl-ink)]"
                        >
                          <span>{DAY_OF_WEEK_SHORT[schedule.dayOfWeek]}</span>
                          <span className="opacity-60">·</span>
                          <span>
                            {schedule.startTime}–{schedule.endTime}
                          </span>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex w-full shrink-0 items-center justify-end gap-2 sm:w-auto">
                  <button
                    type="button"
                    onClick={() => openEditModal(monitoring)}
                    className="cursor-pointer rounded-[7px] border-[1.5px] border-[var(--border)] px-3 py-1.5 text-[13px] font-semibold text-[var(--ink-soft)] transition hover:border-[var(--ink)] hover:text-[var(--ink)]"
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleting(monitoring)}
                    className="cursor-pointer rounded-[7px] border-[1.5px] border-[var(--border)] px-3 py-1.5 text-[13px] font-semibold text-[var(--ink-soft)] transition hover:border-[var(--coral)] hover:text-[var(--coral)]"
                  >
                    Excluir
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Modal Criar / Editar */}
      {formOpen && (
        <MonitoringFormModal
          laboratories={laboratories}
          initialMonitoring={editing}
          onClose={() => {
            setFormOpen(false);
            setEditing(null);
          }}
          onSaved={handleSaved}
        />
      )}

      {/* Modal Confirmar Exclusão */}
      {deleting && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[rgba(27,32,56,0.45)] p-0 sm:items-center sm:p-5"
          onClick={(e) => {
            if (e.target === e.currentTarget && !deleteBusy) setDeleting(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="w-full rounded-t-2xl border-[1.5px] border-[var(--ink)] bg-[var(--white)] p-6 shadow-[6px_6px_0_var(--ink)] sm:max-w-[460px] sm:rounded-[10px] sm:p-7"
          >
            <h2 className="text-2xl font-semibold text-[var(--ink)]">
              Excluir monitoria?
            </h2>
            <p className="mt-2 mb-6 text-sm text-[var(--ink-soft)]">
              <strong className="text-[var(--ink)]">{deleting.subject}</strong>{" "}
              ({deleting.schedules.length}{" "}
              {deleting.schedules.length === 1
                ? "horário cadastrado"
                : "horários cadastrados"}
              ). Ela some da consulta pública e não dá para desfazer.
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                disabled={deleteBusy}
                onClick={confirmDelete}
                className="cursor-pointer rounded-full border-[1.5px] border-[var(--ink)] bg-[var(--coral)] px-5 py-2.5 text-sm font-semibold text-white shadow-[3px_3px_0_var(--ink)] disabled:opacity-60"
              >
                {deleteBusy ? "Excluindo…" : "Excluir monitoria"}
              </button>
              <button
                type="button"
                disabled={deleteBusy}
                onClick={() => setDeleting(null)}
                className="cursor-pointer rounded-full border-[1.5px] border-[var(--ink)] bg-transparent px-5 py-2.5 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--paper-line)]"
              >
                Manter
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast flutuante */}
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
