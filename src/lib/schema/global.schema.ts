import { z } from "zod";

export const idQuerySchema = z.uuidv7();

export type IdQuerySchema = z.input<typeof idQuerySchema>;
export type IdQueryDTO = z.output<typeof idQuerySchema>;