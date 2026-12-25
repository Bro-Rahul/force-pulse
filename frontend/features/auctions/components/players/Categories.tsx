"use client";

import { Tags, Trash2 } from "lucide-react";
import { deleteCategoryAction } from "@/features/auctions/actions";
import { ConfirmButton } from "@/common/components/ConfirmButton";
import { SectionCard } from "@/common/components/SectionCard";
import { useServerAction } from "@/common/hooks/useServerAction";
import { rupees } from "@/common/services/money.service";
import type { AuctionType } from "@/features/auctions/types/AuctionApiTypes";
import { CategoryForm } from "./CategoryForm";

export function Categories({ auction }: { auction: AuctionType }) {
  const { pending, run } = useServerAction();

  return (
    <SectionCard title="Categories" icon={Tags} description="Groups with their own base price, like Icon or Bowler.">
      {auction.categories.length > 0 && (
        <ul className="divide-y divide-outline-variant border-b border-outline-variant">
          {auction.categories.map((category) => (
            <li key={category.id} className="flex flex-wrap items-center justify-between gap-gutter-sm px-gutter-lg py-gutter-sm">
              <span className="min-w-0 type-label wrap-break-word text-on-surface">{category.name}</span>
              <span className="flex items-center gap-gutter-sm">
                <span className="type-mono text-on-surface-variant">{rupees(category.basePrice)}</span>
                <ConfirmButton
                  label={`Remove ${category.name}`}
                  variant="ghost"
                  size="icon"
                  confirmText="Remove"
                  pending={pending}
                  onConfirm={() =>
                    run(() => deleteCategoryAction(auction.id, category.id), {
                      success: `${category.name} removed. Its players are still in the auction.`,
                    })
                  }
                >
                  <Trash2 aria-hidden />
                </ConfirmButton>
              </span>
            </li>
          ))}
        </ul>
      )}
      <CategoryForm auctionId={auction.id} />
    </SectionCard>
  );
}
