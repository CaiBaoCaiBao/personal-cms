/** @description Vitest 配置文件 */

import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
    plugins: [react()],
    resolve: { tsconfigPaths: true },
    test: {
        setupFiles: ["./vitest.setup.ts"],
        projects: [
            {
                extends: true,
                test: {
                    name: "node",
                    environment: "node",
                    include: ["src/**/*.action.test.ts", "src/**/*.mutation.test.ts"],
                },
            },
            {
                extends: true,
                test: {
                    name: "ui",
                    environment: "jsdom",
                    include: ["src/**/*.test.tsx"],
                  },
            }
        ]
    }
})