import { useEffect, useRef, useState } from "react";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

/** Depois disso a tela avisa que está demorando e oferece recarregar. */
const SLOW_MS = 12_000;
/** Duração do fade de saída (igual ao CSS de .mesari-splash). */
const FADE_MS = 280;

const BODY =
  "M17 6H47A8 8 0 0 1 55 14V58L50.4 54 45.8 58 41.2 54 36.6 58 32 54 27.4 58 22.8 54 18.2 58 13.6 54 9 58V14A8 8 0 0 1 17 6Z";

/**
 * Tela de abertura do app: aparece já no HTML (SSR/prerender), antes do JavaScript carregar,
 * e some sozinha quando o primeiro carregamento dos dados termina. Só aparece na abertura:
 * recarregamentos de dados depois disso (ex.: renovação da sessão) não a trazem de volta.
 */
export function AppSplash() {
  const loading = useStore((s) => s.loading);
  const [hiding, setHiding] = useState(false);
  const [gone, setGone] = useState(false);
  const [slow, setSlow] = useState(false);
  const finished = useRef(false);

  useEffect(() => {
    if (finished.current) return;
    if (loading) {
      const timer = window.setTimeout(() => setSlow(true), SLOW_MS);
      return () => window.clearTimeout(timer);
    }
    finished.current = true;
    setHiding(true);
    const timer = window.setTimeout(() => setGone(true), FADE_MS);
    return () => window.clearTimeout(timer);
  }, [loading]);

  if (gone) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Carregando o Mesari"
      className={cn("mesari-splash", hiding && "is-hiding")}
    >
      <div className="flex flex-col items-center">
        <svg viewBox="0 0 64 64" className="mesari-splash-mark" aria-hidden="true">
          <path d={BODY} fill="#EA580C" />
          <rect className="mesari-splash-line" x="17" y="17" width="30" height="6" rx="3" />
          <rect className="mesari-splash-line" x="17" y="28" width="30" height="6" rx="3" />
          <rect className="mesari-splash-line" x="17" y="39" width="21" height="6" rx="3" />
        </svg>
        <span className="mt-4 font-display text-[2rem] font-extrabold leading-none tracking-[-0.035em] text-ink">
          mesari
        </span>
        {slow ? (
          <div className="mt-6 flex max-w-xs flex-col items-center gap-3 text-center">
            <p className="text-sm text-muted-foreground">
              Está demorando mais que o normal. Confira a internet deste aparelho.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              Tentar de novo
            </button>
          </div>
        ) : (
          <p className="mt-3 text-sm text-muted-foreground">Abrindo seu restaurante…</p>
        )}
      </div>
    </div>
  );
}
