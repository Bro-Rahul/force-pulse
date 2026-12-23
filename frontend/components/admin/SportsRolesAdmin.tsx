"use client";

import { useState } from "react";
import { CirclePlus, ListTree, Trash2 } from "lucide-react";
import { addSportsRoleAction, deleteSportsRoleAction } from "@/app/(root)/admin/sports-roles/actions";
import { ConfirmButton } from "@/components/auctions/ConfirmButton";
import { SelectField, TextField } from "@/components/onboarding/FormField";
import { TeamSectionCard } from "@/components/teams/TeamSectionCard";
import { Button } from "@/components/ui/button";
import { useTeamAction } from "@/hooks/useTeamAction";
import { roleLabel } from "@/lib/teams";
import type { SportsRoleNode } from "@/types/sportsAndRolesTypes";

const NEW_SPORT = "none";

const parentOptions = (nodes: SportsRoleNode[], path: string[] = []): { value: string; label: string }[] =>
  nodes.flatMap((node) => {
    const names = [...path, node.name];
    return [{ value: String(node.id), label: roleLabel(names.join(" · ")) }, ...parentOptions(node.children, names)];
  });

/** The sports and playing roles people pick from: add one, or delete one with everything below it. */
export function SportsRolesAdmin({ tree }: { tree: SportsRoleNode[] }) {
  const { pending, run } = useTeamAction();
  const [name, setName] = useState("");
  const [parent, setParent] = useState(NEW_SPORT);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    run(() => addSportsRoleAction(name, parent === NEW_SPORT ? null : Number(parent)), {
      success: "Added.",
      onSuccess: () => setName(""),
    });
  }

  const list = (nodes: SportsRoleNode[]) => (
    <ul className="flex flex-col gap-gutter-xs border-l border-outline-variant pl-gutter-md">
      {nodes.map((node) => (
        <li key={node.id} className="flex flex-col gap-gutter-xs">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <span className="type-body text-on-surface">{roleLabel(node.name)}</span>
            <ConfirmButton
              label={`Delete ${node.name}`}
              size="icon"
              variant="ghost"
              confirmText={node.children.length > 0 ? "Yes, delete it and its roles" : "Yes, delete"}
              pending={pending}
              onConfirm={() => run(() => deleteSportsRoleAction(node.id), { success: `${roleLabel(node.name)} deleted.` })}
            >
              <Trash2 aria-hidden />
            </ConfirmButton>
          </div>
          {node.children.length > 0 && list(node.children)}
        </li>
      ))}
    </ul>
  );

  return (
    <>
      <h1 className="type-headline-lg text-on-surface">Sports and roles</h1>
      <TeamSectionCard title="Add a sport or role" icon={CirclePlus}>
        <form onSubmit={handleSubmit} className="grid items-end gap-gutter-md p-gutter-lg md:grid-cols-[1fr_1fr_auto]">
          <TextField label="Name" required maxLength={100} value={name} onChange={(event) => setName(event.target.value)} />
          <SelectField
            label="Belongs to"
            placeholder="Choose"
            options={[{ value: NEW_SPORT, label: "Nothing (it's a new sport)" }, ...parentOptions(tree)]}
            value={parent}
            onChange={(event) => setParent(event.target.value)}
          />
          <Button type="submit" disabled={pending} className="h-11">
            <CirclePlus aria-hidden />
            Add
          </Button>
        </form>
      </TeamSectionCard>
      <TeamSectionCard
        title="All sports and roles"
        icon={ListTree}
        description="Deleting one also removes it from the players and teams that use it."
      >
        <div className="p-gutter-lg">{list(tree)}</div>
      </TeamSectionCard>
    </>
  );
}
