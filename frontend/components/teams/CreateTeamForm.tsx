"use client";

import { useId, useRef, useState, useTransition } from "react";
import toast from "react-hot-toast";
import { Check, ImagePlus, LoaderCircle } from "lucide-react";
import { TextField } from "@/components/onboarding/FormField";
import { Button } from "@/components/ui/button";
import { createTeamAction } from "@/app/(root)/teams/actions";

const BANNER_HINT = "Upload banner (PNG, JPG · 16:9 · max 1 MB)";
/** Spring's default multipart limit is 1 MB per file. */
const MAX_BANNER_BYTES = 1024 * 1024;

/** "Create a new team" form: POST /teams through a Server Action, which refreshes "My teams" on success. */
export function CreateTeamForm() {
  const bannerId = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [bannerName, setBannerName] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, startTransition] = useTransition();

  function pickBanner(input: HTMLInputElement) {
    const file = input.files?.[0];
    if (file && file.size > MAX_BANNER_BYTES) {
      input.value = "";
      setBannerName(null);
      setErrors((current) => ({ ...current, teamBanner: "Choose an image of 1 MB or less" }));
      return;
    }
    setErrors((current) => {
      const next = { ...current };
      delete next.teamBanner;
      return next;
    });
    setBannerName(file?.name ?? null);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();

    startTransition(async () => {
      const result = await createTeamAction(data);
      if (!result.ok) {
        setErrors(result.errors ?? {});
        toast.error(result.message);
        return;
      }
      setErrors({});
      setBannerName(null);
      formRef.current?.reset();
      toast.success(`${name} created. You're the Team Admin.`);
    });
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate
      aria-busy={pending}
      className="grid grid-cols-1 gap-gutter-md p-gutter-lg md:grid-cols-12"
    >
      <TextField
        label="Team name"
        name="name"
        required
        maxLength={60}
        placeholder="e.g. Bandra Coastal XI"
        error={errors.name}
        className="md:col-span-6"
      />
      <TextField
        label="City / home ground"
        name="address"
        required
        placeholder="e.g. Mumbai · Shivaji Park"
        error={errors.address}
        className="md:col-span-6"
      />
      <TextField
        label="Team bio"
        name="teamBio"
        required
        placeholder="Open club squad for weekend T20 leagues and 7v7 turf cups."
        error={errors.teamBio}
        className="md:col-span-6"
      />

      <div className="flex flex-col gap-1.5 md:col-span-4">
        <span className="type-label text-on-surface">Team banner</span>
        <label
          htmlFor={bannerId}
          className="flex cursor-pointer items-center justify-between gap-gutter-sm rounded-lg border border-dashed border-outline bg-surface-container-low px-3.5 py-2 transition-state hover:bg-surface-container has-focus-visible:outline-2 has-focus-visible:outline-primary"
        >
          <span className="flex min-w-0 items-center gap-gutter-sm">
            <ImagePlus className="size-4.5 shrink-0 text-primary" aria-hidden />
            <span className="truncate text-label-sm text-on-surface-variant">{bannerName ?? BANNER_HINT}</span>
          </span>
          <span className="shrink-0 rounded-sm border border-outline-variant bg-surface-container-lowest px-2 py-0.5 text-label-sm text-primary">
            Browse
          </span>
        </label>
        <input
          id={bannerId}
          name="teamBanner"
          type="file"
          accept="image/png,image/jpeg,image/webp"
          aria-invalid={errors.teamBanner ? true : undefined}
          aria-describedby={errors.teamBanner ? `${bannerId}-error` : undefined}
          className="sr-only"
          onChange={(event) => pickBanner(event.currentTarget)}
        />
        {errors.teamBanner && (
          <span id={`${bannerId}-error`} role="alert" className="text-label-sm text-error">
            {errors.teamBanner}
          </span>
        )}
      </div>

      <div className="flex items-end md:col-span-2">
        <Button type="submit" variant="secondary" className="h-11 w-full" disabled={pending}>
          {pending ? <LoaderCircle className="animate-spin motion-reduce:animate-none" aria-hidden /> : <Check aria-hidden />}
          {pending ? "Creating…" : "Create team"}
        </Button>
      </div>
    </form>
  );
}
