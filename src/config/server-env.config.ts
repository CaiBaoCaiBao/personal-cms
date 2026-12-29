import "server-only";
import {
    deepClone,
    deepFreeze
} from "@/lib/utils";
import {
    serverEnvSchema,
    type ServerEnv
} from "@/schema/env/server-env.schema";

const serverEnv = serverEnvSchema.parse({
    ENV: process.env.NODE_ENV,
    IS_PRO: process.env.isPro,
    DATABASE_URL: process.env.DATABASE_URL,
    
    QWEN_API_KEY: process.env.QWEN_API_KEY,
    QWEN_API_URL: process.env.QWEN_API_URL,

    ZHI_PU_API_URL: process.env.ZHI_PU_API_URL,
    ZHI_PU_API_KEY: process.env.ZHI_PU_API_KEY,
});

export const serverEnvConfig: ServerEnv = deepFreeze(deepClone(serverEnv));