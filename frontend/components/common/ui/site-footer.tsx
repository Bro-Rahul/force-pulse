import Link from "next/link";
import { FOOTER_COLUMNS, FOOTER_SPORTS_LINE } from "@/constants/navigation";
import { SITE } from "@/constants/site";
import { LogoMark } from "./logo";

export function SiteFooter() {
  return (
    <footer className="bg-primary text-on-primary">
      <div className="container-page py-gutter-xl grid grid-cols-1 md:grid-cols-12 gap-gutter-xl">
        <div className="md:col-span-5 flex flex-col gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <LogoMark size={40} className="rounded bg-surface-container-lowest p-0.5" />
            <span className="font-headline text-headline-md">{SITE.name}</span>
          </div>
          <p className="text-body-md text-surface-variant max-w-sm">{SITE.footerBlurb}</p>
        </div>

        {FOOTER_COLUMNS.map((column) => (
          <nav key={column.title} aria-label={column.title} className={`${column.span} flex flex-col gap-gutter-sm`}>
            <h2 className="font-label text-label-sm text-secondary-container uppercase tracking-wider">
              {column.title}
            </h2>
            <ul className="flex flex-col gap-gutter-xs text-body-md text-surface-variant">
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="rounded transition-colors duration-state-change hover:text-on-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-primary"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="border-t border-primary-container">
        <div className="container-page py-gutter-md flex flex-col sm:flex-row items-center justify-between gap-gutter-sm font-label text-label-sm text-surface-variant">
          <span>{`© ${SITE.copyrightYear} ${SITE.name} · ${SITE.tagline}`}</span>
          <span>{FOOTER_SPORTS_LINE}</span>
        </div>
      </div>
    </footer>
  );
}
