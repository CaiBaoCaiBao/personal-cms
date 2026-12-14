import {
    clientEnvSchema,
    type ClientEnv
} from "@/lib/schema/env/client-env.schema";
import {
    deepClone,
    deepFreeze
} from "@/lib/utils";

const clientEnv = clientEnvSchema.parse({
    APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
});

export const clientEnvConfig: ClientEnv = deepFreeze(deepClone(clientEnv));
