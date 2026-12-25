import { Check, LoaderCircle } from "lucide-react";
import { Button } from "@/common/components/ui/button";

/** The last row of an edit form on the manage page. */
export function SaveChangesButton({ pending }: { pending: boolean }) {
  return (
    <div className="flex justify-end border-t border-outline-variant pt-gutter-md md:col-span-12">
      <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={pending}>
        {pending ? <LoaderCircle className="animate-spin motion-reduce:animate-none" aria-hidden /> : <Check aria-hidden />}
        {pending ? "Saving…" : "Save changes"}
      </Button>
    </div>
  );
}
