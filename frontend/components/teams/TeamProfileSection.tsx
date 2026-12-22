"use client";

import toast from "react-hot-toast";
import { Save, SquarePen } from "lucide-react";
import { TextField } from "@/components/onboarding/FormField";
import { Button } from "@/components/ui/button";
import type { Team } from "@/types/teams/TeamTypes";
import { TeamSectionCard } from "./TeamSectionCard";

export type TeamProfileInput = Pick<Team, "name" | "city" | "sportsLabel" | "bio">;

type TeamProfileSectionProps = {
  team: Team;
  canEdit: boolean;
  onSave: (profile: TeamProfileInput) => void;
};

const FORM_ID = "team-profile-form";

/** Team name, home ground, sports and bio. Editable by the Team Admin, read-only for everyone else. */
export function TeamProfileSection({ team, canEdit, onSave }: TeamProfileSectionProps) {
  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const text = (key: string) => String(data.get(key) ?? "").trim();
    const name = text("name");
    if (!name) return;
    onSave({ name, city: text("city"), sportsLabel: text("sportsLabel"), bio: text("bio") });
    toast.success("Team profile saved.");
  }

  return (
    <TeamSectionCard
      title="Team profile"
      icon={SquarePen}
      description="Only the Team Admin can change the team name, home ground, sports and bio."
      badge={
        <span className="badge badge-gold">{canEdit ? "Team Admin only" : "Read-only · Team Admin only"}</span>
      }
      action={
        canEdit && (
          <Button type="submit" form={FORM_ID}>
            <Save aria-hidden />
            Save team profile
          </Button>
        )
      }
    >
      <form id={FORM_ID} onSubmit={handleSubmit}>
        <fieldset disabled={!canEdit} className="grid grid-cols-1 gap-gutter-md p-gutter-lg disabled:opacity-70 md:grid-cols-12">
          <legend className="sr-only">Team details</legend>
          <TextField label="Team name" name="name" required maxLength={60} defaultValue={team.name} className="md:col-span-4" />
          <TextField label="City / home ground" name="city" defaultValue={team.city} className="md:col-span-4" />
          <TextField label="Active sports" name="sportsLabel" defaultValue={team.sportsLabel} className="md:col-span-4" />
          <TextField label="Team bio" name="bio" defaultValue={team.bio} className="md:col-span-12" />
        </fieldset>
      </form>
    </TeamSectionCard>
  );
}
