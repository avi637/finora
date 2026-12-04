import { z } from "zod";
import { fullNameSchema } from "./auth";

/** Profile settings input validation (PRD FR-5.2 — update display name). */
export const updateProfileSchema = z.object({
  fullName: fullNameSchema,
});
