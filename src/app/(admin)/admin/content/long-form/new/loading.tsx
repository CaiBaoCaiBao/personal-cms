import { Spinner } from "@/components/ui/spinner";

export default function Loading() {
    return (
        <p className="text-center text-sm text-gray-500">
            <Spinner />Loading...Loading...
        </p>
    )
}