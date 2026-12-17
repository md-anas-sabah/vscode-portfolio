"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PDFDocumentLoadingTask, PDFDocumentProxy, RenderTask } from "pdfjs-dist";
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  FileText,
  Loader2,
  Maximize2,
  Minus,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ResumeViewerProps {
  url: string;
  fileName: string;
  updated: string;
}

const MIN_ZOOM = 0.5;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.25;
const STAGE_PADDING = 40;

const glassButton =
  "inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-white/70 bg-white/65 text-foreground/75 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] backdrop-blur transition-colors hover:bg-white hover:text-foreground disabled:pointer-events-none disabled:opacity-40 dark:border-white/10 dark:bg-white/[0.07] dark:text-foreground/80 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] dark:hover:bg-white/[0.12]";

const glassPill =
  "inline-flex h-8 items-center gap-1 rounded-full border border-white/70 bg-white/55 px-2.5 font-mono text-[11px] text-foreground/75 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] backdrop-blur dark:border-white/10 dark:bg-white/[0.06] dark:text-foreground/80 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]";

/**
 * Renders one PDF page to a crisp canvas at the requested CSS scale.
 * Re-renders when the scale changes (zoom or container resize).
 */
function PdfPage({
  doc,
  pageNumber,
  scale,
}: {
  doc: PDFDocumentProxy;
  pageNumber: number;
  scale: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [rendered, setRendered] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let task: RenderTask | null = null;

    const render = async () => {
      const page = await doc.getPage(pageNumber);
      if (cancelled || !canvasRef.current) return;

      const canvas = canvasRef.current;
      const outputScale = Math.min(window.devicePixelRatio || 1, 2);
      const viewport = page.getViewport({ scale: scale * outputScale });
      const context = canvas.getContext("2d");
      if (!context) return;

      canvas.width = Math.max(1, Math.floor(viewport.width));
      canvas.height = Math.max(1, Math.floor(viewport.height));
      canvas.style.width = `${viewport.width / outputScale}px`;
      canvas.style.height = `${viewport.height / outputScale}px`;

      task = page.render({ canvas, canvasContext: context, viewport });
      try {
        await task.promise;
        if (!cancelled) setRendered(true);
      } catch (error) {
        if ((error as { name?: string })?.name !== "RenderingCancelledException") {
          throw error;
        }
      }
    };

    void render().catch(() => {
      // A failed render leaves the page placeholder visible; loading errors are
      // handled by the parent with a download fallback.
    });

    return () => {
      cancelled = true;
      task?.cancel();
    };
  }, [doc, pageNumber, scale]);

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[10px] bg-white shadow-[0_20px_44px_-20px_rgba(15,23,42,0.45)] ring-1 ring-black/5 transition-opacity duration-300",
        rendered ? "opacity-100" : "opacity-70",
      )}
    >
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`Resume page ${pageNumber}`}
        className="block bg-white"
      />
    </div>
  );
}

/**
 * Custom glassmorphism PDF viewer for the resume.
 * Uses pdf.js to paint pages onto canvases (no native iframe chrome) with
 * page navigation, zoom controls and download / open-in-new-tab actions.
 */
export function ResumeViewer({ url, fileName, updated }: ResumeViewerProps) {
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [numPages, setNumPages] = useState(0);
  const [pageSize, setPageSize] = useState<{ width: number; height: number } | null>(null);
  const [stage, setStage] = useState({ width: 0, height: 0 });
  const [zoom, setZoom] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const pageRefs = useRef<Array<HTMLDivElement | null>>([]);

  // Track the stage size so the first page fits inside the glass viewer and
  // re-fits whenever the viewport or sidebar changes.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const { width, height } = entry.contentRect;
      setStage((prev) =>
        prev.width === width && prev.height === height ? prev : { width, height },
      );
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Load the PDF document and read its page count / base page size.
  useEffect(() => {
    let cancelled = false;
    let loadingTask: PDFDocumentLoadingTask | null = null;

    const load = async () => {
      try {
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = "/resume/pdf.worker.min.mjs";

        loadingTask = pdfjs.getDocument({ url });
        const pdf = await loadingTask.promise;
        if (cancelled) return;

        const firstPage = await pdf.getPage(1);
        const firstViewport = firstPage.getViewport({ scale: 1 });
        if (cancelled) return;

        setDoc(pdf);
        setNumPages(pdf.numPages);
        setPageSize({ width: firstViewport.width, height: firstViewport.height });
        setZoom(1);
        setCurrentPage(1);
        setLoading(false);
      } catch {
        if (cancelled) return;
        setLoading(false);
        setError("Could not render the PDF preview in this browser.");
      }
    };

    void load();

    return () => {
      cancelled = true;
      if (loadingTask) void loadingTask.destroy();
    };
  }, [url]);

  const fitScale = pageSize
    ? Math.min(
        Math.max((stage.width - STAGE_PADDING) / pageSize.width, 0.1),
        Math.max((stage.height - STAGE_PADDING) / pageSize.height, 0.1),
      )
    : 1;
  const scale = fitScale * zoom;

  const goToPage = useCallback(
    (page: number) => {
      const target = Math.min(Math.max(page, 1), Math.max(numPages, 1));
      setCurrentPage(target);
      const el = pageRefs.current[target - 1];
      const stage = stageRef.current;
      if (el && stage) {
        stage.scrollTo({ top: Math.max(el.offsetTop - 20, 0), behavior: "smooth" });
      }
    },
    [numPages],
  );

  const zoomOut = useCallback(
    () => setZoom((z) => Math.max(MIN_ZOOM, Math.round((z - ZOOM_STEP) * 100) / 100)),
    [],
  );
  const zoomIn = useCallback(
    () => setZoom((z) => Math.min(MAX_ZOOM, Math.round((z + ZOOM_STEP) * 100) / 100)),
    [],
  );

  return (
    <section
      aria-label="Resume PDF viewer"
      className={cn(
        "relative overflow-hidden rounded-[22px] border backdrop-blur-2xl backdrop-saturate-150",
        "border-white/70 bg-white/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_18px_48px_-24px_rgba(16,24,24,0.35)]",
        "dark:border-white/10 dark:bg-white/[0.045] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_18px_48px_-20px_rgba(0,0,0,0.8)]",
      )}
    >
      {/* Colour wash behind the frosted surface so the glass tint is visible */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-12 -top-16 size-52 rounded-full bg-accent/25 blur-3xl dark:bg-accent/15"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 -right-10 size-52 rounded-full bg-[#f472b6]/20 blur-3xl dark:bg-[#ef4444]/12"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/55 via-white/10 to-white/35 dark:from-white/[0.05] dark:via-transparent dark:to-white/[0.02]"
      />

      {/* Toolbar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-x-3 gap-y-2.5 border-b border-white/60 bg-white/35 px-3 py-2.5 backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.035] sm:px-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-white/70 bg-white/60 text-accent shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] backdrop-blur dark:border-white/10 dark:bg-white/[0.07] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
            <FileText className="size-4" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-[12.5px] font-semibold leading-snug tracking-tight text-foreground">
              {fileName}
            </p>
            <p className="font-mono text-[10px] leading-snug text-muted-foreground">
              PDF{numPages > 0 ? ` · ${numPages} ${numPages === 1 ? "page" : "pages"}` : ""} ·
              Updated {updated}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {numPages > 1 && (
            <div className="mr-0.5 flex items-center gap-1">
              <button
                type="button"
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage <= 1}
                className={glassButton}
                aria-label="Previous page"
                title="Previous page"
              >
                <ChevronLeft className="size-3.5" />
              </button>
              <span className={cn(glassPill, "min-w-[78px] justify-center")} aria-live="polite">
                Page {currentPage} / {numPages}
              </span>
              <button
                type="button"
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage >= numPages}
                className={glassButton}
                aria-label="Next page"
                title="Next page"
              >
                <ChevronRight className="size-3.5" />
              </button>
            </div>
          )}

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={zoomOut}
              disabled={loading || Boolean(error) || zoom <= MIN_ZOOM}
              className={glassButton}
              aria-label="Zoom out"
              title="Zoom out"
            >
              <Minus className="size-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              disabled={loading || Boolean(error)}
              className={cn(glassPill, "min-w-[62px] justify-center transition-colors hover:bg-white dark:hover:bg-white/[0.12]")}
              aria-label="Fit page"
              title="Fit page"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              onClick={zoomIn}
              disabled={loading || Boolean(error) || zoom >= MAX_ZOOM}
              className={glassButton}
              aria-label="Zoom in"
              title="Zoom in"
            >
              <Plus className="size-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              disabled={loading || Boolean(error)}
              className={glassButton}
              aria-label="Fit page to viewer"
              title="Fit page"
            >
              <Maximize2 className="size-3.5" />
            </button>
          </div>

          <span className="mx-0.5 hidden h-5 w-px bg-white/70 dark:bg-white/10 sm:block" aria-hidden />

          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className={glassButton}
            aria-label="Open resume in a new tab"
            title="Open in new tab"
          >
            <ExternalLink className="size-3.5" />
          </a>
          <a
            href={url}
            download={fileName}
            className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-accent px-3 text-[11.5px] font-medium text-accent-foreground shadow-[0_8px_20px_-8px_rgba(11,114,133,0.8)] transition-colors hover:bg-accent-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Download className="size-3.5" />
            Download
          </a>
        </div>
      </div>

      {/* Stage */}
      <div
        ref={stageRef}
        role="region"
        aria-label="Resume pages"
        className="relative z-10 h-[min(72vh,860px)] overflow-auto bg-gradient-to-b from-white/25 via-transparent to-white/10 px-4 py-4 dark:from-black/10 dark:via-transparent dark:to-black/5 sm:px-5 sm:py-5"
      >
        {loading && (
          <div className="grid h-full place-items-center">
            <div className="flex flex-col items-center gap-3 text-center">
              <span className="grid size-12 place-items-center rounded-2xl border border-white/70 bg-white/60 text-accent shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] backdrop-blur dark:border-white/10 dark:bg-white/[0.07]">
                <Loader2 className="size-5 animate-spin" />
              </span>
              <div>
                <p className="text-[13px] font-medium text-foreground">Preparing the resume</p>
                <p className="mt-0.5 text-[11.5px] text-muted-foreground">
                  Rendering pages into the viewer…
                </p>
              </div>
            </div>
          </div>
        )}

        {!loading && error && (
          <div className="grid h-full place-items-center">
            <div className="flex max-w-xs flex-col items-center gap-3 text-center">
              <span className="grid size-12 place-items-center rounded-2xl border border-white/70 bg-white/60 text-amber-600 backdrop-blur dark:border-white/10 dark:bg-white/[0.07]">
                <AlertTriangle className="size-5" />
              </span>
              <div>
                <p className="text-[13px] font-medium text-foreground">{error}</p>
                <p className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground">
                  You can still open the PDF directly or download a copy using the buttons
                  above.
                </p>
              </div>
              <Button asChild size="sm">
                <a href={url} target="_blank" rel="noopener noreferrer">
                  Open PDF <ExternalLink />
                </a>
              </Button>
            </div>
          </div>
        )}

        {!loading && !error && doc && (
          <div className="flex flex-col items-center gap-4">
            {Array.from({ length: numPages }, (_, index) => (
              <div
                key={index + 1}
                ref={(node) => {
                  pageRefs.current[index] = node;
                }}
              >
                <PdfPage doc={doc} pageNumber={index + 1} scale={scale} />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
