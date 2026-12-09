"use client";
import { LongFormListVO } from "@/type/content.type";
interface Props {
    initialData: {
        list: LongFormListVO[]
        total: number
    } | undefined,
}

export function LongForm(props: Props) {
    const { initialData } = props
    console.log(initialData)
    return (<>
        LongForm
    </>)
}