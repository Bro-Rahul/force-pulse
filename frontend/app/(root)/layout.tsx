import { SiteFooter } from "@/common/components/layout/SiteFooter";
import { SiteHeader } from "@/common/components/layout/SiteHeader";

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <SiteHeader />
      {/* Short pages keep the colour of their last section down to the footer. */}
      <main id="top" className="flex-1 has-[>.bg-surface-container-low:last-child]:bg-surface-container-low">
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
