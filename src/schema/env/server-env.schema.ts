import { z } from "zod";

export const serverEnvSchema = z.object({
    ENV: z.enum(["development", "test", "production"]),
    IS_PRO: z.coerce.boolean(),
    DATABASE_URL: z.url("DATABASE_URL must be a valid URL"),
    QWEN_MT_FLASH_API_KEY: z.string("QWEN_MT_FLASH_API_KEY must be a valid API key"),
    ZHI_PU_API_URL: z.string("ZHI_PU_API_URL must be a valid API URL"),
    GLM_4_7_FLASH_API_KEY: z.string("GLM_4_7_FLASH_API_KEY must be a valid API key"),
}).transform((val) => ({
    node: {
        env: val.ENV,
        isPro: val.IS_PRO,
    },
    database: {
        url: val.DATABASE_URL,
    },
    translation: {
        "qwen-mt-flash": val.QWEN_MT_FLASH_API_KEY,
        "glm-4-7-flash": val.GLM_4_7_FLASH_API_KEY,
    },
    "open-platform": {
        "zhi-pu": {
            url: val.ZHI_PU_API_URL,
        },
    },
}));

export type ServerEnv = z.output<typeof serverEnvSchema>;