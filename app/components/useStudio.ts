"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  generatePage,
  getHistory,
  publishPage,
  restoreVersion,
} from "../actions";
import type { LivePage } from "../../lib/live-pages/types";
import type { BannerVariant } from "./Banner";

export interface StatusMessage {
  variant: BannerVariant;
  text: string;
  cta?: { label: string; href: string };
}

const STORE_CTA = { label: "Ver en la tienda →", href: "/tienda" };

/**
 * Encapsulates all Studio client state and server-action orchestration so the
 * view stays presentational. Components receive plain values and callbacks.
 */
export function useStudio() {
  const [prompt, setPrompt] = useState("");
  const [html, setHtml] = useState("");
  // The prompt that produced the current `html`, captured at generation time so
  // editing the textarea afterwards cannot mislabel what gets published.
  const [generatedPrompt, setGeneratedPrompt] = useState("");

  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  const [confirmingPublish, setConfirmingPublish] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [publishMsg, setPublishMsg] = useState<StatusMessage | null>(null);

  const [history, setHistory] = useState<LivePage[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [confirmingRestoreId, setConfirmingRestoreId] = useState<number | null>(null);
  const [restoringId, setRestoringId] = useState<number | null>(null);

  // Synchronous guard against a double-tap entering a mutation twice before the
  // disabling state has re-rendered.
  const mutating = useRef(false);

  const refreshHistory = useCallback(async () => {
    try {
      const res = await getHistory();
      if (res.ok) {
        setHistory(res.data);
        setHistoryError(null);
      } else {
        setHistoryError(res.error);
      }
    } catch {
      // The server action itself rejected (network/serialization) — surface it
      // instead of leaving the spinner stuck forever.
      setHistoryError("No se pudo cargar el historial.");
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshHistory();
  }, [refreshHistory]);

  const generate = useCallback(async () => {
    // Synchronous double-tap guard, same as the mutation handlers: the disabled
    // state has a render-cycle of delay, so a fast second tap could run twice.
    if (mutating.current) return;
    mutating.current = true;
    setGenerating(true);
    setGenError(null);
    setPublishMsg(null);
    setConfirmingPublish(false);
    try {
      const result = await generatePage(prompt);
      setHtml(result);
      setGeneratedPrompt(prompt);
    } catch {
      // Keep any existing preview so a transient failure is not destructive.
      setGenError("No pudimos generar la página. Probá de nuevo.");
    } finally {
      setGenerating(false);
      mutating.current = false;
    }
  }, [prompt]);

  const requestPublish = useCallback(() => {
    setPublishMsg(null);
    setConfirmingPublish(true);
  }, []);

  const cancelPublish = useCallback(() => {
    setConfirmingPublish(false);
  }, []);

  const confirmPublish = useCallback(async () => {
    if (mutating.current) return;
    mutating.current = true;
    setPublishing(true);
    try {
      const res = await publishPage(html, generatedPrompt);
      if (res.ok) {
        const time = new Date(res.data.publishedAt).toLocaleTimeString("es-AR", {
          hour: "2-digit",
          minute: "2-digit",
          // h23 keeps midnight as 00, not 24.
          hourCycle: "h23",
        });
        setPublishMsg({
          variant: "success",
          text: `Publicado en la tienda a las ${time}.`,
          cta: STORE_CTA,
        });
        void refreshHistory();
      } else {
        setPublishMsg({ variant: "error", text: res.error });
      }
    } catch {
      // The action itself rejected (network/serialization) — surface it instead
      // of leaving the confirm panel up with no feedback.
      setPublishMsg({ variant: "error", text: "Error de red. Probá de nuevo." });
    } finally {
      setConfirmingPublish(false);
      setPublishing(false);
      mutating.current = false;
    }
  }, [html, generatedPrompt, refreshHistory]);

  const requestRestore = useCallback((id: number) => {
    setPublishMsg(null);
    setConfirmingRestoreId(id);
  }, []);

  const cancelRestore = useCallback(() => {
    setConfirmingRestoreId(null);
  }, []);

  const confirmRestore = useCallback(
    async (id: number) => {
      if (mutating.current) return;
      mutating.current = true;
      setRestoringId(id);
      try {
        const res = await restoreVersion(id);
        if (res.ok) {
          setPublishMsg({
            variant: "success",
            text: "Versión restaurada y publicada en la tienda.",
            cta: STORE_CTA,
          });
          void refreshHistory();
        } else {
          setPublishMsg({ variant: "error", text: res.error });
        }
      } catch {
        // The action itself rejected (network/serialization) — surface it instead
        // of leaving the confirm buttons up with no feedback.
        setPublishMsg({ variant: "error", text: "Error de red. Probá de nuevo." });
      } finally {
        setConfirmingRestoreId(null);
        setRestoringId(null);
        mutating.current = false;
      }
    },
    [refreshHistory]
  );

  return {
    prompt,
    html,
    generating,
    genError,
    confirmingPublish,
    publishing,
    publishMsg,
    history,
    historyLoading,
    historyError,
    confirmingRestoreId,
    restoringId,
    onPromptChange: setPrompt,
    generate,
    requestPublish,
    cancelPublish,
    confirmPublish,
    requestRestore,
    cancelRestore,
    confirmRestore,
  };
}
