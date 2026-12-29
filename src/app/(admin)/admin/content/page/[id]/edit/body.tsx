"use client";

import { IdQuerySchema } from "@/schema/global.schema";

interface Props {
    id: IdQuerySchema;
}

export function PageBody({ id }: Props) {
    return (
        <div>
            {id}
        </div>
    )
}