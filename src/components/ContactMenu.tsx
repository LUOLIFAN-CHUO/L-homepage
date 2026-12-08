import { externalTarget, shownUrl, type ExternalLink } from "../site/copy.ts";

export default function ContactMenu({ label, links }: { label: string; links: ExternalLink[] }) {
  return (
    <details className="contact">
      <summary className="contact-btn" data-id="C.E-02" data-f="F-06" aria-controls="contact-menu">
        <span>{label}</span>
        <svg className="chev" viewBox="0 0 10 10" fill="none" aria-hidden="true">
          <path d="M1.5 3.5 5 7l3.5-3.5" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </summary>
      <div className="contact-menu" id="contact-menu" data-id="C.E-09">
        <ul data-f="F-06">
          {links.map((link, index) => (
            <li key={link.label}>
              <a className="contact-item" href={link.url} {...externalTarget(link.url)}
                 data-id={`C.E-09.${index + 1}`} data-f="F-06">
                <span className="contact-label">{link.label}</span>
                <span className="contact-url">{shownUrl(link.url)}</span>
                <span className="contact-arrow" aria-hidden="true">↗</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </details>
  );
}
