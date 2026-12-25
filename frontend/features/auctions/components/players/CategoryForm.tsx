"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { createCategoryAction } from "@/features/auctions/actions";
import { MoneyField } from "@/features/auctions/components/MoneyField";
import { TextField } from "@/common/components/form/FormField";
import { Button } from "@/common/components/ui/button";
import { useServerAction } from "@/common/hooks/useServerAction";
import { showServerErrors } from "@/common/lib/formErrors";
import { auctionCategoryValidator, type AuctionCategoryValidatorType } from "@/features/auctions/validators/auctionValidators";

export function CategoryForm({ auctionId }: { auctionId: number }) {
  const { pending, run } = useServerAction();
  const form = useForm<AuctionCategoryValidatorType>({
    resolver: zodResolver(auctionCategoryValidator),
    defaultValues: { name: "", basePrice: "" },
  });

  const onSubmit = (values: AuctionCategoryValidatorType) =>
    run(() => createCategoryAction(auctionId, values), {
      success: "Category added.",
      onSuccess: () => form.reset(),
      onFailure: ({ errors }) => showServerErrors(form, errors),
    });

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      noValidate
      aria-busy={pending}
      className="flex flex-col gap-gutter-md p-gutter-lg"
    >
      <Controller
        control={form.control}
        name="name"
        render={({ field, fieldState: { error } }) => (
          <TextField {...field} label="Category name" required maxLength={50} placeholder="Icon" error={error?.message} />
        )}
      />
      <Controller
        control={form.control}
        name="basePrice"
        render={({ field, fieldState: { error } }) => (
          <MoneyField {...field} label="Base price (₹)" required error={error?.message} />
        )}
      />
      <Button type="submit" variant="outline" disabled={pending} className="self-end">
        Add category
      </Button>
    </form>
  );
}
