import { PageHeader } from "./header";
import { PageBody } from "./body";
import Provider from "./provider";
export default function Page() {
    return (
        <Provider className="flex min-h-0 flex-1 flex-col">
            <PageHeader />
            <PageBody />
        </Provider>
    )
}