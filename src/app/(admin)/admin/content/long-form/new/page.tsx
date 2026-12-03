import { NewLongForm } from "@/components/page/admin/long-form/new";
import { NewLongFormHeader } from "@/components/page/admin/long-form/new/header";
import Provider from "./provider";

export default function Page() {
    return (
        <Provider>
            <NewLongFormHeader />
            <NewLongForm />
        </Provider>
    )
}