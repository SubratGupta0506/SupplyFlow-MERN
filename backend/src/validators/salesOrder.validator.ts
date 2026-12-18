import { z } from "zod";
import { Types } from "mongoose";

export const salesOrderIdSchema = z.object({
  id: z
    .string()
    .trim()
    .refine((val) => Types.ObjectId.isValid(val), "Invalid sales order ID"),
});