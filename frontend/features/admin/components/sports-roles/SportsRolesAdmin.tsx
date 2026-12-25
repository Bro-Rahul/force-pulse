import { CirclePlus, ListTree, Trash2 } from "lucide-react";
import { deleteSportsRoleAction } from "@/features/admin/actions";
import { ConfirmActionButton } from "@/common/components/ConfirmActionButton";
import { SectionCard } from "@/common/components/SectionCard";
import { roleLabel } from "@/common/services/text.service";
import type { SportsRoleNode } from "@/common/types/SportsRolesTypes";
import { AddSportsRoleForm } from "./AddSportsRoleForm";

/** The sports and playing roles people pick from: add one, or delete one with everything below it. */
export function SportsRolesAdmin({ tree }: { tree: SportsRoleNode[] }) {
  const list = (nodes: SportsRoleNode[]) => (
    <ul className="flex flex-col gap-gutter-xs border-l border-outline-variant pl-gutter-md">
      {nodes.map((node) => (
        <li key={node.id} className="flex flex-col gap-gutter-xs">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <span className="type-body text-on-surface">{roleLabel(node.name)}</span>
            <ConfirmActionButton
              label={`Delete ${node.name}`}
              size="icon"
              variant="ghost"
              confirmText={node.children.length > 0 ? "Yes, delete it and its roles" : "Yes, delete"}
              action={deleteSportsRoleAction.bind(null, node.id)}
              success={`${roleLabel(node.name)} deleted.`}
            >
              <Trash2 aria-hidden />
            </ConfirmActionButton>
          </div>
          {node.children.length > 0 && list(node.children)}
        </li>
      ))}
    </ul>
  );

  return (
    <>
      <h1 className="type-headline-lg text-on-surface">Sports and roles</h1>
      <SectionCard title="Add a sport or role" icon={CirclePlus}>
        <AddSportsRoleForm tree={tree} />
      </SectionCard>
      <SectionCard
        title="All sports and roles"
        icon={ListTree}
        description="Deleting one also removes it from the players and teams that use it."
      >
        <div className="p-gutter-lg">{list(tree)}</div>
      </SectionCard>
    </>
  );
}
