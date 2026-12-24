import { z } from "zod";

export const serverEnvSchema = z.object({
    ENV: z.enum(["development", "test", "production"]),
    IS_PRO: z.coerce.boolean(),
    DATABASE_URL: z.url("DATABASE_URL must be a valid URL"),
    QWEN_API_KEY: z.string("QWEN_API_KEY must be a valid API key"),
    QWEN_API_URL: z.string("QWEN_API_URL must be a valid API URL"),
    ZHI_PU_API_URL: z.string("ZHI_PU_API_URL must be a valid API URL"),
    ZHI_PU_API_KEY: z.string("ZHI_PU_API_KEY must be a valid API key"),
}).transform((val) => ({
    node: {
        env: val.ENV,
        isPro: val.IS_PRO,
    },
    database: {
        url: val.DATABASE_URL,
    },
    "open-platform": {
        "zhi-pu": {
            url: val.ZHI_PU_API_URL,
            apiKey: val.ZHI_PU_API_KEY,
        },
        qwen: {
            url: val.QWEN_API_URL,
            apiKey: val.QWEN_API_KEY,
        }
    },
}));

export type ServerEnv = z.output<typeof serverEnvSchema>;