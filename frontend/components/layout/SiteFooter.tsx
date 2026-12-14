import Link from "next/link";
import { BrandMark } from "@/components/layout/BrandMark";
import { FOOTER_COLUMNS } from "@/constants/home";


export function SiteFooter() {
  return (
    <footer className="bg-primary text-on-primary">
      <div className="page-container grid grid-cols-1 gap-gutter-xl py-gutter-xl md:grid-cols-12">
        <div className="flex flex-col gap-gutter-sm md:col-span-5">
          <BrandMark tone="dark" showTagline={false} className="self-start" />
          <p className="max-w-sm text-body-md text-surface-variant">
            Multi-sport tournament management and live player auctions for leagues, clubs, and
            corporate championships.
          </p>
        </div>

        {FOOTER_COLUMNS.map((col, i) => (
          <div key={col.title} className={`flex flex-col gap-gutter-sm ${i === 0 ? "md:col-span-3" : "md:col-span-4"}`}>
            <h3 className="text-label-sm uppercase tracking-wider text-secondary-container">{col.title}</h3>
            <ul className="flex flex-col gap-gutter-xs text-body-md text-surface-variant">
              {col.links.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="transition-state hover:text-on-primary">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-primary-container">
        <div className="page-container flex flex-col items-center justify-between gap-gutter-sm py-gutter-md text-center text-label-sm text-surface-variant sm:flex-row sm:text-left">
          <span>© 2026 Force Pulse · Feel the pulse of every match.</span>
          <span>Cricket · Football · Badminton · Kabaddi · Volleyball</span>
        </div>
      </div>
    </footer>
  );
}
