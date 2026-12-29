import { z } from "zod";

export const clientEnvSchema = z.object({
    APP_NAME: z.string().min(1, "APP_NAME is required"),
}).transform((val) => ({
    app: {
        name: val.APP_NAME,
    }
}));


export type ClientEnv = z.output<typeof clientEnvSchema>;
