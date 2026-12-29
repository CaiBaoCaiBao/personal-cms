"use client";
import {
    useFormContext,
    Controller
} from "react-hook-form";
import { PageInputSchema } from "@/schema/content/page.schema";
import {
    Field,
    FieldLabel,
    FieldError,
    FieldGroup,
    FieldDescription
} from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Input } from "@/components/ui/input";
import { useContextDispatch } from "./context";
import { excerptFromJsonBody, normalizePath, cn } from "@/lib/utils";
import { Link } from "lucide-react";

const SEO_TITLE_LIMIT = 60;
const DESCRIPTION_LIMIT = 160;

function CharCount({
    value,
    limit
}: {
    value: string;
    limit: number;
}) {
    const length = value.length;
    return (
        <span
            className={cn(
                "text-xs tabular-nums text-muted-foreground",
                length > limit && "text-destructive"
            )}
        >
            {length}/{limit}
        </span>
    )
}

export function SeoForm() {
    const { control, watch } = useFormContext<PageInputSchema>();
    const pageTitle = watch("title") ?? "";
    const seoTitle = watch("seoTitle") ?? "";
    const description = watch("description") ?? "";
    const jsonBody = watch("jsonBody");
    const bodyExcerpt = excerptFromJsonBody(
        jsonBody ?? { type: "doc", content: [] },
        DESCRIPTION_LIMIT,
    );
    const dispatch = useContextDispatch();

    return (
        <div className="flex flex-col gap-5">
            <FieldGroup className="gap-4">
                <Controller
                    name="seoTitle"
                    control={control}
                    render={({ field, fieldState }) => {
                        return (
                            <Field data-invalid={fieldState.invalid || undefined}>
                                <div className="flex items-center justify-between gap-2">
                                    <FieldLabel htmlFor={field.name}>SEO Title</FieldLabel>
                                    <CharCount value={seoTitle} limit={SEO_TITLE_LIMIT} />
                                </div>
                                <Input
                                    {...field}
                                    id={field.name}
                                    value={field.value ?? ""}
                                    placeholder={pageTitle || "SEO Title"}
                                    autoComplete="off"
                                    aria-invalid={fieldState.invalid || undefined}
                                    onChange={(e) => {
                                        field.onChange(e.target.value);
                                        dispatch({ type: "setDirty", dirty: true });
                                    }}
                                />
                                <FieldDescription>
                                    Leave blank to use the page title.
                                </FieldDescription>
                                {fieldState.error?.message && (
                                    <FieldError>
                                        {fieldState.error.message}
                                    </FieldError>
                                )}
                            </Field>
                        )
                    }}
                />
                <Controller
                    name="path"
                    control={control}
                    render={({ field, fieldState }) => {
                        return (
                            <Field data-invalid={fieldState.invalid || undefined}>
                                <FieldLabel htmlFor={field.name}>Path</FieldLabel>
                                <InputGroup>
                                    <InputGroupAddon align="inline-start">
                                        <Link className="size-3.5" />
                                    </InputGroupAddon>
                                    <InputGroupInput
                                        {...field}
                                        id={field.name}
                                        value={field.value ?? ""}
                                        placeholder="/about"
                                        autoComplete="off"
                                        aria-invalid={fieldState.invalid || undefined}
                                        spellCheck={false}
                                        onChange={(e) => {
                                            field.onChange(normalizePath(e.target.value));
                                            dispatch({ type: "setDirty", dirty: true });
                                        }}
                                    />
                                </InputGroup>
                                <FieldDescription>
                                    Use a short, readable URL such as /about.
                                </FieldDescription>
                                {fieldState.error?.message && (
                                    <FieldError>
                                        {fieldState.error.message}
                                    </FieldError>
                                )}
                            </Field>
                        )
                    }}
                />
                <Controller
                    name="description"
                    control={control}
                    render={({ field, fieldState }) => {
                        return (
                            <Field data-invalid={fieldState.invalid || undefined}>
                                <div className="flex items-center justify-between gap-2">
                                    <FieldLabel htmlFor={field.name}>Description</FieldLabel>
                                    <CharCount value={description} limit={DESCRIPTION_LIMIT} />
                                </div>
                                <Textarea
                                    {...field}
                                    id={field.name}
                                    value={field.value ?? ""}
                                    spellCheck={false}
                                    autoComplete="off"
                                    aria-invalid={fieldState.invalid || undefined}
                                    placeholder={bodyExcerpt || "A concise summary of this page"}
                                    className="min-h-20 resize-none text-sm leading-relaxed"
                                    rows={3}
                                    onChange={(e) => {
                                        field.onChange(e.target.value);
                                        dispatch({ type: "setDirty", dirty: true });
                                    }}
                                />
                                <FieldDescription>
                                    Leave blank to use the first paragraph of the body.
                                </FieldDescription>
                                {fieldState.error?.message && (
                                    <FieldError>
                                        {fieldState.error.message}
                                    </FieldError>
                                )}
                            </Field>
                        )
                    }}
                />
            </FieldGroup>
        </div>
    )
}
