"use client";
import {
    useSearchParams,
    useRouter,
    usePathname,
} from "next/navigation";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { useDebounce } from "@/hooks/use-debounce";

export function AdminPage() {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const [search, setSearch] = useState(() => searchParams.get("search") ?? "");

    const { debouncedFn: syncSearchToUrl } = useDebounce((val: string) => {
        const params = new URLSearchParams(searchParams.toString());
        if (val) params.set("search", val);
        else params.delete("search");
        router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    }, 500);

    return (
        <div>
            <Input
                value={search}
                onChange={(e) => {
                    const val = e.target.value;
                    setSearch(val);
                    syncSearchToUrl(val);
                }}
                placeholder="Search..."
            />
        </div>
    )
}
