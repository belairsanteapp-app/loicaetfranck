import { z } from "zod";
import { internationalPhoneSchema } from "@/validations/cameroon-phone.schema";

export const rsvpSchema = z.object({
  guestId: z.string().trim().min(1, "Sélectionnez votre nom dans la liste"),
  phone: internationalPhoneSchema,
});

export type RsvpConfirmationInput = z.infer<typeof rsvpSchema>;