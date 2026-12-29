import { describe, expect, test, vi } from "vitest";
import { QueryClient } from "@tanstack/react-query";
import { PageMutation } from "@/lib/mutation/page.mutation";
import { createPageInput } from "@/mocks/page.factory";
import { createPageAction } from "@/action/page.action";

vi.mock("@/action/page.action", () => ({
    createPageAction: vi.fn(),
}));

describe("PageMutation.new", () => {
    test("成功时返回 action 数据", async () => {
        const input = createPageInput({ status: "draft" });
        vi.mocked(createPageAction).mockResolvedValue({ ok: true, data: input });
        const client = new QueryClient();
        const result = await client.getMutationCache().build(client, PageMutation.new()).execute(input);
        expect(createPageAction).toHaveBeenCalledWith(input);
        expect(result).toEqual(input);
    });
    test("action 失败时抛错", async () => {
        vi.mocked(createPageAction).mockResolvedValue({
            ok: false,
            error: {
                message: "CONTENT_PAGE.BAD_REQUEST",
                code: "BAD_REQUEST",
                status: 400,
                module: "CONTENT_PAGE",
                except: true,
                timestamp: "2026-12-29T00:00:00.000Z",
            },
        });
        const client = new QueryClient();
        await expect(
            client.getMutationCache().build(client, PageMutation.new()).execute(
                createPageInput(),
            ),
        ).rejects.toThrow("CONTENT_PAGE.BAD_REQUEST");
    });
});