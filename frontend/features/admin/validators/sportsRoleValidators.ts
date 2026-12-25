import z from "zod";
import { requiredText } from "@/common/validators/fieldValidators";

export const addSportsRoleValidator = z.object({
  name: requiredText("Enter a name", 100),
  /** The id of the sport or role it belongs to, or "none" for a new sport. */
  parentId: z.string(),
});

export type AddSportsRoleValidatorType = z.infer<typeof addSportsRoleValidator>;
