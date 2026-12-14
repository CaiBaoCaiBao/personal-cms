import "server-only";
import {
    deepClone,
    deepFreeze
} from "@/lib/utils";
import {
    serverEnvSchema,
    type ServerEnv
} from "@/lib/schema/env/server-env.schema";

const serverEnv = serverEnvSchema.parse({
    ENV: process.env.NODE_ENV,
    IS_PRO: process.env.isPro,
    DATABASE_URL: process.env.DATABASE_URL,
});

export const serverEnvConfig: ServerEnv = deepFreeze(deepClone(serverEnv));