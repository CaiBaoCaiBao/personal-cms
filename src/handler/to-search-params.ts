/** 将可序列化字段写入 URLSearchParams，跳过 undefined / null / ''。 */
export function toSearchParams(
    input: Record<string, unknown>
): URLSearchParams {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(input)) {
        if (value === undefined || value === null || value === "") continue;
        params.set(key, String(value));
    }
    return params;
}
