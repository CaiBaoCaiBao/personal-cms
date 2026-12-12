import type { Result } from "@/handler/result";

export async function parseResult<T>(res: Response): Promise<T> {
    const json = (await res.json()) as Result<T>;
    if (!json.ok) {
        throw new Error(json.message ?? json.error.message);
    }
    if (json.data === undefined) {
        throw new Error("查询结果为空");
    }
    return json.data;
}
