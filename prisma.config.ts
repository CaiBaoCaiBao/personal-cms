import { config } from "dotenv";
import {
  defineConfig as ormConfig,
  postgres18,
  postgresDriver
} from "@prisma/orm-postgres/config";
import { fileURLToPath } from "node:url";
import { definePrismaConfig } from 'prisma/config';

const envFile =
  process.env.NODE_ENV === "test"
    ? ".env.test"
    : process.env.NODE_ENV === "production"
      ? ".env.production"
      : ".env.development";

const contract = fileURLToPath(
  new URL("./src/prisma/**/*.prisma", import.meta.url),
).replaceAll("\\", "/");

config({ path: envFile });

export default definePrismaConfig({
  orm: ormConfig({
    contract: {
      path: contract,
      requiredCapabilities: [...postgres18, ...postgresDriver],
    },
    db: {
      connection: process.env['DATABASE_URL']!,
    },
  }),
});
