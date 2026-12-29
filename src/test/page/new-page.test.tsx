import { describe, expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AppHeader, AppHeaderFrame } from "@/components/app-header";
import { createPageAction } from "@/action/page.action";
import Page from "@/app/(admin)/admin/content/page/new/page";

vi.mock("@/action/page.action", () => ({
    createPageAction: vi.fn(async (input) => ({ ok: true, data: input })),
}));
vi.mock("next/link", () => ({
    default: ({ children, href }: { children: React.ReactNode; href: string }) => (
        <a href={href}>{children}</a>
    ),
}));
vi.mock("@/components/editor", async () => {
    const React = await import("react");
    const html = "<p>Hello published page</p>";
    const json = {
        type: "doc",
        content: [{
            type: "paragraph",
            content: [{ type: "text", text: "Hello published page" }],
        }],
    };

    return {
        default: {
            Root: ({
                children,
                onUpdate,
            }: {
                children: React.ReactNode;
                onUpdate?: (html: string, json: unknown) => void;
            }) => {
                const onUpdateRef = React.useRef(onUpdate);
                onUpdateRef.current = onUpdate;
                React.useEffect(() => {
                    onUpdateRef.current?.(html, json);
                }, []);
                return <div>{children}</div>;
            },
            Body: (props: React.ComponentProps<"div">) => (
                <div role="textbox" {...props} />
            ),
        },
    };
});

function renderPage() {
    const client = new QueryClient({
        defaultOptions: { mutations: { retry: false } },
    });
    return render(
        <QueryClientProvider client={client}>
            <AppHeaderFrame>
                <AppHeader />
                <Page />
            </AppHeaderFrame>
        </QueryClientProvider>,
    );
}

describe("new page submit", () => {
    test("Save Draft 会调用 createPageAction", async () => {
        const user = userEvent.setup();
        renderPage();
        await user.click(await screen.findByRole("button", { name: "Save Draft" }));
        await vi.waitFor(() => {
            expect(createPageAction).toHaveBeenCalledWith(
                expect.objectContaining({
                    type: "page",
                    status: "draft",
                }),
            );
        });
    });
    test("Publish 会调用 createPageAction", async () => {
        const user = userEvent.setup();
        renderPage();

        await user.type(screen.getByPlaceholderText("Untitled"), "About");
        await user.type(screen.getByLabelText("Page path"), "/about");

        await user.click(await screen.findByRole("button", { name: "Publish" }));
        await user.click(await screen.findByRole("button", { name: /^Save$/ }));

        await vi.waitFor(() => {
            expect(createPageAction).toHaveBeenCalledWith(
                expect.objectContaining({
                    type: "page",
                    status: "published",
                    title: "About",
                    path: "/about",
                }),
            );
        });
    });
});
