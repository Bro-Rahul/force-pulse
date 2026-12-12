import { SiteFooter } from "@/components/common/ui/site-footer";
import { SiteHeader } from "@/components/common/ui/site-header";

/** Pages with the site header and footer. Sign-in pages in (auth) render without them. */
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <SiteHeader />
      {children}
      <SiteFooter />
    </>
  );
}
