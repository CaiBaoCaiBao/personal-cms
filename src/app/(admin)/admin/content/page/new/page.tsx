import { PageHeader } from "./header";
import { PageBody } from "./body";
import Provider from "./provider";
export default function Page() {
    return (
        <Provider>
            <PageHeader />
            <PageBody />
        </Provider>
    )
}