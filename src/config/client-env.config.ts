import {
    clientEnvSchema,
    type ClientEnv
} from "@/schema/env/client-env.schema";
import {
    deepClone,
    deepFreeze
} from "@/lib";

const clientEnv = clientEnvSchema.parse({
    APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
    APP_URL: process.env.NEXT_PUBLIC_APP_URL,
});

export const clientEnvConfig: ClientEnv = deepFreeze(deepClone(clientEnv));