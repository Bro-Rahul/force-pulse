import Form from "next/form";
import { ArrowRight } from "lucide-react";
import { TextField } from "@/common/components/form/FormField";
import { Button } from "@/common/components/ui/button";
import { cn } from "@/common/lib/utils";

type TeamCodeFormProps = {
  /** The join page, which shows the team before anyone joins it. */
  action: string;
  label: string;
  hint?: string;
  /** The code that was tried, and what was wrong with it. */
  code?: string;
  error?: string;
  /** Puts the button beside the field from `md`, for a full-width card. */
  wide?: boolean;
};

/** Opens the join page for a code, which goes in its URL. */
export function TeamCodeForm({ action, label, hint, code, error, wide }: TeamCodeFormProps) {
  return (
    <Form
      action={action}
      className={cn("grid w-full grid-cols-1 items-start gap-gutter-md text-left", wide && "md:grid-cols-12")}
    >
      <TextField
        key={code}
        label={label}
        name="code"
        mono
        required
        maxLength={64}
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        placeholder="e.g. K7WMP3XR"
        defaultValue={code}
        hint={hint}
        error={error}
        className={cn("[&_input]:tracking-wider [&_input]:uppercase [&_input]:placeholder:normal-case", wide && "md:col-span-9")}
      />
      <Button type="submit" className={cn("h-11 w-full", wide && "md:col-span-3 md:mt-6.5")}>
        Find team
        <ArrowRight aria-hidden />
      </Button>
    </Form>
  );
}
