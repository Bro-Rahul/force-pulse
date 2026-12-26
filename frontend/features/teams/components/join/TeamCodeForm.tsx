import Form from "next/form";
import { ArrowRight } from "lucide-react";
import { TextField } from "@/common/components/form/FormField";
import { Button } from "@/common/components/ui/button";

type TeamCodeFormProps = {
  /** The join page, which shows the team before anyone joins it. */
  action: string;
  label: string;
  hint?: string;
  /** The code that was tried, and what was wrong with it. */
  code?: string;
  error?: string;
};

/** Opens the join page for a code, which goes in its URL. */
export function TeamCodeForm({ action, label, hint, code, error }: TeamCodeFormProps) {
  return (
    <Form
      action={action}
      className="grid w-full grid-cols-1 items-start gap-gutter-md md:grid-cols-12"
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
        className="md:col-span-9 [&_input]:tracking-wider [&_input]:uppercase [&_input]:placeholder:normal-case"
      />
      <Button type="submit" className="h-11 w-full md:col-span-3 md:mt-6.5">
        Find team
        <ArrowRight aria-hidden />
      </Button>
    </Form>
  );
}
