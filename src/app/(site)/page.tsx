import { clientEnvConfig } from "@/config/client-env.config";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: `${clientEnvConfig.app.name} | Home`,
    description: "Home page",
};

export default function Page() {
    return (<>
        Home Page
    </>);
}
