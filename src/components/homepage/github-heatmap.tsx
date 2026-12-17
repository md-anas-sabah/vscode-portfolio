"use client";

import { useMemo, useRef, useState } from "react";
import type { ContributionWeek } from "@/lib/github";
import { cn } from "@/lib/utils";

interface GithubHeatmapProps {
  weeks: ContributionWeek[];
  total: number;
  from: string;
  to: string;
  username: string;
}

const CELL = 10;
const GAP = 3;
const STEP = CELL + GAP;
const GUTTER = 30;
const WEEKDAYS = ["", "Mon", "", "Wed", "", "Fri", ""];

interface Cell {
  date: string;
  count: number;
  week: number;
  day: number;
}

function levelFor(count: number) {
  if (count <= 0) return 0;
  if (count <= 2) return 1;
  if (count <= 5) return 2;
  if (count <= 9) return 3;
  return 4;
}

function formatLongDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));
}

function yearRange(from: string, to: string) {
  const fromYear = Number(from.slice(0, 4));
  const toYear = Number(to.slice(0, 4));
  if (!fromYear || !toYear) return "";
  if (fromYear === toYear) return String(fromYear);
  return `${fromYear}–${String(toYear).slice(-2)}`;
}

/**
 * Reference-style GitHub contribution graph: month labels across the top,
 * Mon/Wed/Fri labels on the left, 7×N grid of rounded green cells, and a
 * bottom row with the yearly total (swaps to the hovered/focused day) plus
 * a Less→More legend. Roving tabindex + arrow keys for keyboard users.
 */
export function GithubHeatmap({ weeks, total, from, to, username }: GithubHeatmapProps) {
  const cells = useMemo<Cell[]>(() => {
    const list: Cell[] = [];
    weeks.forEach((week, weekIndex) => {
      week.days.forEach((day, dayIndex) => {
        list.push({
          date: day.date,
          count: day.count,
          week: weekIndex,
          day: day.weekday >= 0 && day.weekday <= 6 ? day.weekday : dayIndex,
        });
      });
    });
    return list;
  }, [weeks]);

  const monthLabels = useMemo(() => {
    const labels: { week: number; label: string }[] = [];
    let lastMonth = -1;
    weeks.forEach((week, weekIndex) => {
      const first = week.days[0];
      if (!first) return;
      const date = new Date(`${first.date}T00:00:00Z`);
      const month = date.getUTCMonth();
      if (month !== lastMonth) {
        labels.push({
          week: weekIndex,
          label: new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" }).format(date),
        });
        lastMonth = month;
      }
    });
    // Keep at least two columns between labels so they never collide.
    return labels.filter((label, i) => i === 0 || label.week - (labels[i - 1]?.week ?? 0) >= 2);
  }, [weeks]);

  const [focusIndex, setFocusIndex] = useState(() => Math.max(0, cells.length - 1));
  const [hovering, setHovering] = useState(false);
  const cellRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const moveFocus = (nextIndex: number) => {
    if (nextIndex < 0 || nextIndex >= cells.length) return;
    setFocusIndex(nextIndex);
    cellRefs.current[nextIndex]?.focus();
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    if (!target.classList.contains("heat-cell")) return;

    let next = focusIndex;
    switch (event.key) {
      case "ArrowRight":
        next = focusIndex + 7;
        break;
      case "ArrowLeft":
        next = focusIndex - 7;
        break;
      case "ArrowDown":
        if (cells[focusIndex + 1]?.week === cells[focusIndex]?.week) next = focusIndex + 1;
        break;
      case "ArrowUp":
        if (cells[focusIndex - 1]?.week === cells[focusIndex]?.week) next = focusIndex - 1;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = cells.length - 1;
        break;
      case "PageUp":
        next = Math.max(0, focusIndex - 7 * 4);
        break;
      case "PageDown":
        next = Math.min(cells.length - 1, focusIndex + 7 * 4);
        break;
      default:
        return;
    }
    event.preventDefault();
    moveFocus(next);
  };

  const active = cells[focusIndex] ?? cells[cells.length - 1];
  const gridWidth = weeks.length * STEP - GAP;
  const range = yearRange(from, to);

  return (
    <div>
      {/* Heatmap */}
      <div className="overflow-x-auto pb-1" tabIndex={-1}>
        <div className="min-w-max">
          {/* Month labels */}
          <div className="flex">
            <div className="shrink-0" style={{ width: GUTTER }} aria-hidden="true" />
            <div className="relative mb-2 h-[18px]" style={{ width: gridWidth }} aria-hidden="true">
              {monthLabels.map((month) => (
                <span
                  key={`${month.week}-${month.label}`}
                  className="absolute top-0 whitespace-nowrap text-[13px] leading-none text-foreground/65"
                  style={{ left: month.week * STEP }}
                >
                  {month.label}
                </span>
              ))}
            </div>
          </div>

          <div className="flex">
            {/* Weekday labels */}
            <div
              className="grid shrink-0"
              style={{
                width: GUTTER,
                gridTemplateRows: `repeat(7, ${CELL}px)`,
                rowGap: GAP,
              }}
              aria-hidden="true"
            >
              {WEEKDAYS.map((day, index) => (
                <span
                  key={index}
                  className="whitespace-nowrap text-[12.5px] leading-none text-foreground/65"
                  style={{ lineHeight: `${CELL}px` }}
                >
                  {day}
                </span>
              ))}
            </div>

            {/* Day grid */}
            <div
              role="grid"
              aria-label={`GitHub contribution calendar for @${username}, ${total} contributions in the last year`}
              onKeyDown={onKeyDown}
              className="grid"
              style={{
                gridTemplateRows: `repeat(7, ${CELL}px)`,
                gridAutoFlow: "column",
                gridAutoColumns: `${CELL}px`,
                gap: GAP,
              }}
            >
              {cells.map((cell, index) => (
                <button
                  key={cell.date}
                  ref={(el) => {
                    cellRefs.current[index] = el;
                  }}
                  type="button"
                  role="gridcell"
                  tabIndex={index === focusIndex ? 0 : -1}
                  aria-label={`${formatLongDate(cell.date)}: ${cell.count} contribution${cell.count === 1 ? "" : "s"}`}
                  aria-selected={index === focusIndex}
                  onFocus={() => {
                    setFocusIndex(index);
                    setHovering(true);
                  }}
                  onBlur={() => setHovering(false)}
                  onMouseEnter={() => {
                    setFocusIndex(index);
                    setHovering(true);
                  }}
                  onMouseLeave={() => setHovering(false)}
                  onClick={() => {
                    setFocusIndex(index);
                    setHovering(true);
                  }}
                  className={cn("heat-cell cursor-pointer", `heat-${levelFor(cell.count)}`)}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom row: total / hovered day + legend */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <p
          className="font-mono text-[9.5px] font-normal uppercase tracking-[0.12em] text-foreground"
          aria-live="polite"
        >
          {hovering && active ? (
            <>
              <span className="text-[9.5px] font-normal">{formatLongDate(active.date)}</span> ·{" "}
              <span className="ttext-[9.5px] font-normal">{active.count}</span> contribution
              {active.count === 1 ? "" : "s"}
            </>
          ) : (
            <>
              <span className="text-[9.5px] font-normal">{total.toLocaleString("en-US")}</span>{" "}
              contribution{total === 1 ? "" : "s"}
              {range && (
                <>
                  {" "}
                  <span className="text-foreground/50">·</span> {range}
                </>
              )}
            </>
          )}
        </p>

        <div
          className="flex items-center gap-3 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-foreground/60"
          aria-hidden="true"
        >
          <span>Less</span>
          <span className="flex items-center gap-1.5">
            {[0, 1, 2, 3, 4].map((level) => (
              <span key={level} className={cn("block size-2.5 rounded-[3px]", `heat-${level}`)} />
            ))}
          </span>
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
