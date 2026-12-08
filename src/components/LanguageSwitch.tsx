import { languages, languageTags, pagePath, type Language } from "../content/model.ts";

const names = { ja: ["日本語", "日"], en: ["English", "EN"], zh: ["中文", "中"] };

export default function LanguageSwitch({ language, path, label }: { language: Language; path: string; label: string }) {
  return (
    <ul className="lang-switch" data-id="C.E-05" data-f="F-05" aria-label={label}>
      {languages.map((code, index) => (
        <li key={code}>
          <a className="lang-link" data-id={`C.E-05${"abc"[index]}`} data-lang={code}
             href={pagePath(code, path)} hrefLang={languageTags[code]} lang={languageTags[code]}
             aria-current={code === language ? "true" : undefined} aria-label={names[code][0]}>
            <span className="full">{names[code][0]}</span>
            <span className="short" aria-hidden="true">{names[code][1]}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
