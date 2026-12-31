import { copy } from "../copy";
import { LICENSE_URL } from "../repo";
import { BASE, useApp } from "../state";
import { Sponsor } from "./Sponsor";
import { For } from "solid-js";
import { lang, LANGS, setLang, t, type Lang } from "../i18n";
import { pullProgress, pushProgress, setSyncCode, syncCode } from "../sync";

/** The panel's foot: only the sponsor link stays in sight; the rest lives in the ⋯ menu. */
export function PanelFooter() {
  return (
    <footer>
      <Sponsor />
    </footer>
  );
}

/** The ⋯ menu's contents: sharing, language and the links that used to fill the footer. */
export function MoreMenu() {
  const app = useApp();
  return (
    <>
      <button
        class="btn primary"
        type="button"
        onClick={() =>
          app.setState((s) => {
            s.embedOpen = true;
          })
        }
      >
        {t("embedMap")}
      </button>
      <button class="btn" type="button" onClick={(e) => void copy(app.viewLink(), e.currentTarget)}>
        {t("copyLink")}
      </button>
      <button
        class="btn"
        type="button"
        onClick={(e) => {
          const el = e.currentTarget;
          const progress = new URL(app.progressLink()).searchParams.get("progress") ?? "";
          const prev = el.textContent;
          void pushProgress(progress).then((ok) => {
            el.textContent = t(ok ? "syncPushOk" : "syncPushFail");
            setTimeout(() => {
              el.textContent = prev;
            }, 1500);
          });
        }}
      >
        {t("syncPush")}
      </button>
      <button
        class="btn"
        type="button"
        onClick={() => {
          void pullProgress().then((progress) => {
            if (progress) location.href = `${BASE}?progress=${encodeURIComponent(progress)}`;
            else alert(t("syncPullFail"));
          });
        }}
      >
        {t("syncPull")}
      </button>
      <button class="btn" type="button" onClick={(e) => void copy(syncCode(), e.currentTarget)}>
        {t("syncCode")}
      </button>
      <button
        class="btn"
        type="button"
        onClick={() => {
          const code = prompt(t("syncSetCodePrompt"))?.trim();
          if (code) setSyncCode(code);
        }}
      >
        {t("syncSetCode")}
      </button>
      <select
        class="lang"
        name="lang"
        aria-label={t("language")}
        value={lang}
        onChange={(e) => setLang(e.currentTarget.value as Lang)}
      >
        <For each={Object.entries(LANGS)}>{([code, name]) => <option value={code}>{name}</option>}</For>
      </select>
      <div class="links">
        <a href={`${BASE}browse/`}>{t("browse")}</a>
        <a href={LICENSE_URL} target="_blank" rel="noopener">
          CC BY 4.0
        </a>
      </div>
    </>
  );
}
