import { z } from "zod";

export const serverEnvSchema = z.object({
    ENV: z.enum(["development", "test", "production"]),
    IS_PRO: z.coerce.boolean(),
    DATABASE_URL: z.string().url("DATABASE_URL must be a valid URL"),
}).transform((val) => ({
    node: {
        env: val.ENV,
        isPro: val.IS_PRO,
    },
    database: {
        url: val.DATABASE_URL,
    }
}));

export type ServerEnv = z.output<typeof serverEnvSchema>;