import type { ReactNode } from "react";
import type { Monitoring, MonitoringSchedule } from "@/types/monilab";

interface MonitoringCardProps {
  monitoring: Monitoring;
  schedule: MonitoringSchedule;
  subtitle: string;
  actions?: ReactNode;
}

export function MonitoringCard({
  monitoring,
  schedule,
  subtitle,
  actions,
}: MonitoringCardProps) {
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
    <article className="mb-3 flex flex-wrap items-stretch gap-4 overflow-hidden rounded-[10px] border-[1.5px] border-[var(--border)] bg-[var(--white)] transition-colors hover:border-[var(--ink)] sm:flex-nowrap sm:gap-5">
      <div className="flex w-[78px] shrink-0 flex-col items-center justify-center border-r-[1.5px] border-[var(--ink)] bg-[var(--hl)] px-2 py-3 font-serif text-[17px] font-bold leading-tight text-[var(--hl-ink)] sm:w-[92px] sm:text-[19px]">
        <span>{schedule.startTime}</span>
        <span className="font-sans text-xs font-semibold opacity-75">
          até {schedule.endTime}
        </span>
      </div>

      <div className="min-w-0 flex-1 py-4 pr-3 sm:pr-1">
        <h3 className="text-[17px] font-semibold leading-snug text-[var(--ink)] sm:text-[18px]">
          {monitoring.subject}
        </h3>
        <p className="mt-0.5 text-sm text-[var(--ink-soft)]">{subtitle}</p>

        {lab ? (
          <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[13.5px] text-[var(--ink-soft)]">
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
            <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[13.5px] text-[var(--ink-soft)]">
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

      {actions && (
        <div className="flex w-full shrink-0 items-center justify-end gap-2 px-4 pb-3.5 sm:w-auto sm:py-4 sm:pl-0 sm:pr-4">
          {actions}
        </div>
      )}
    </article>
  );
}
