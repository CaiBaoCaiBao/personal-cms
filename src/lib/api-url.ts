import { clientEnvConfig } from "@/config/client-env.config";

/** 浏览器用相对路径；服务端 prefetch 使用 client 环境中的 APP_URL。 */
export function apiUrl(path: string): string {
    const normalized = path.startsWith("/") ? path : `/${path}`;
    if (typeof window !== "undefined") return normalized;
    return `${clientEnvConfig.app.url}${normalized}`;
}
