"use client";

import { useEffect, useRef, useState } from "react";

const STORAGE_KEY = "manto-verde-css-preview";
const STYLE_ID = "manto-verde-css-preview";

function applyPreviewCss(frame: HTMLIFrameElement | null, css: string) {
  const previewDocument = frame?.contentDocument;
  if (!previewDocument?.head) return false;

  let style = previewDocument.querySelector<HTMLStyleElement>(`#${STYLE_ID}`);
  if (!style) {
    style = previewDocument.createElement("style");
    style.id = STYLE_ID;
    previewDocument.head.append(style);
  }
  style.textContent = css;
  return true;
}

export function StylePlayground() {
  const frame = useRef<HTMLIFrameElement>(null);
  const [css, setCss] = useState("");
  const [path, setPath] = useState("/");
  const [previewPath, setPreviewPath] = useState("/");
  const [previewVersion, setPreviewVersion] = useState(0);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    setCss(window.localStorage.getItem(STORAGE_KEY) ?? "");
  }, []);

  function openPreview() {
    let url: URL;
    try {
      url = new URL(path, window.location.origin);
    } catch {
      setNotice("Informe um caminho válido, como / ou /museu.");
      return;
    }

    if (url.origin !== window.location.origin) {
      setNotice("A prévia aceita apenas páginas deste mesmo site.");
      return;
    }

    setPreviewPath(`${url.pathname}${url.search}${url.hash}`);
    setPreviewVersion((version) => version + 1);
    setNotice("");
  }

  function applyCss() {
    window.localStorage.setItem(STORAGE_KEY, css);
    setNotice(
      applyPreviewCss(frame.current, css)
        ? "CSS aplicado somente à prévia neste navegador."
        : "A prévia ainda está carregando. Tente aplicar novamente.",
    );
  }

  function clearCss() {
    window.localStorage.removeItem(STORAGE_KEY);
    setCss("");
    applyPreviewCss(frame.current, "");
    setNotice("Rascunho removido; a prévia voltou ao estilo original.");
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-4xl font-extrabold">Estúdio de estilos</h1>
        <p className="mt-2 text-sm text-muted">
          Experimente CSS na prévia abaixo. O rascunho fica apenas neste navegador e não altera o site
          publicado nem o visual de outros visitantes.
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="space-y-3">
          <label htmlFor="css-preview" className="block text-sm font-semibold">
            CSS de prévia
          </label>
          <textarea
            id="css-preview"
            value={css}
            onChange={(event) => setCss(event.target.value)}
            spellCheck={false}
            rows={22}
            className="w-full resize-y rounded-md border border-white/15 bg-surface p-3 font-mono text-sm text-ink outline-none focus:border-accent"
            placeholder={"/* Exemplo */\nbody {\n  background: #10251c;\n}"}
          />
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={applyCss}
              className="rounded-md bg-brand px-4 py-2 font-semibold text-void hover:bg-brand-soft"
            >
              Aplicar na prévia
            </button>
            <button
              type="button"
              onClick={clearCss}
              className="rounded-md border border-white/20 px-4 py-2 text-sm hover:bg-white/5"
            >
              Limpar rascunho
            </button>
          </div>
        </section>

        <section className="min-w-0 space-y-3">
          <div className="flex flex-wrap items-end gap-3">
            <label htmlFor="preview-path" className="min-w-0 flex-1 text-sm font-semibold">
              Página para pré-visualizar
              <input
                id="preview-path"
                value={path}
                onChange={(event) => setPath(event.target.value)}
                className="mt-1 w-full rounded-md border border-white/15 bg-surface px-3 py-2 font-mono text-sm outline-none focus:border-accent"
                placeholder="/"
              />
            </label>
            <button
              type="button"
              onClick={openPreview}
              className="rounded-md border border-white/20 px-4 py-2 text-sm hover:bg-white/5"
            >
              Abrir prévia
            </button>
          </div>
          <iframe
            key={previewVersion}
            ref={frame}
            src={previewPath}
            title="Prévia local do site"
            onLoad={() =>
              applyPreviewCss(frame.current, window.localStorage.getItem(STORAGE_KEY) ?? "")
            }
            className="h-[70vh] min-h-[32rem] w-full rounded-lg border border-white/15 bg-white"
          />
        </section>
      </div>

      {notice && (
        <p role="status" className="rounded-md bg-surface px-3 py-2 text-sm text-muted">
          {notice}
        </p>
      )}
    </div>
  );
}
