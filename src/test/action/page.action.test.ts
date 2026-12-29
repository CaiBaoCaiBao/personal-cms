import { beforeEach, describe, expect, test, vi } from "vitest";
import { faker } from "@faker-js/faker";
import { createPageAction } from "@/action/page.action";
import { createPageInput } from "@/mocks/page.factory";

faker.seed(20261229);

describe("createPageAction", () => {
    beforeEach(() => {
        vi.spyOn(console, "log").mockImplementation(() => { });
    });
    test("draft 可以通过", async () => {
        const input = createPageInput({ status: "draft", title: "" });
        const res = await createPageAction(input);
        expect(res.ok).toBe(true);
        if (res.ok) expect(res.data).toMatch(/^[0-9a-f-]{36}$/i);
    });
    test("published 会补全 seoTitle 和 description", async () => {
        const text = "Hello published page";
        const input = createPageInput({
            status: "published",
            title: "About",
            path: "/about",
            seoTitle: "",
            description: "",
            htmlBody: `<p>${text}</p>`,
            jsonBody: {
                type: "doc",
                content: [{ type: "paragraph", content: [{ type: "text", text }] }],
            },
        });
        const res = await createPageAction(input);
        expect(res.ok).toBe(true);
        if (res.ok) expect(res.data).toMatch(/^[0-9a-f-]{36}$/i);
    });
    test("archived 会被拒绝", async () => {
        const res = await createPageAction(createPageInput({
            status: "archived",
            path: "/about",
        }));
        expect(res.ok).toBe(false);
        if (!res.ok) expect(res.error.code).toBe("BAD_REQUEST");
    });
    test("published 路径非法会失败", async () => {
        const res = await createPageAction(createPageInput({
            status: "published",
            path: "about",
        }));
        expect(res.ok).toBe(false);
    });
});