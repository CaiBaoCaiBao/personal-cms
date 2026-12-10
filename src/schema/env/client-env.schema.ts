import { z } from "zod";

export const clientEnvSchema = z.object({
    APP_NAME: z.string().min(1, "APP_NAME is required"),
    APP_URL: z.string().url("APP_URL must be a valid URL").default("http://127.0.0.1:3000"),
}).transform((val) => ({
    app: {
        name: val.APP_NAME,
        url: val.APP_URL.replace(/\/$/, ""),
    }
}));


export type ClientEnv = z.output<typeof clientEnvSchema>;
