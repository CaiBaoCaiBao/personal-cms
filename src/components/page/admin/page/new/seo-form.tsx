"use client";

import { useFormContext, Controller } from "react-hook-form";
import {
    Field,
    FieldGroup,
    FieldLabel,
    FieldDescription,
    FieldError,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group";
import { Link2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PageSchema } from "@/lib/schema/conent/page.schema";
import {
    excerptFromHtml,
    DESCRIPTION_EXCERPT_MAX,
} from "@/lib/utils/excerpt";

const SEO_TITLE_MAX = 60;
const DESCRIPTION_MAX = DESCRIPTION_EXCERPT_MAX;

export function SeoForm() {
    const { control, watch } = useFormContext<PageSchema>();
    const pageTitle = watch("content.title");
    const htmlBody = watch("body.htmlBody");
    const bodyExcerpt = excerptFromHtml(htmlBody ?? "");

    return (
        <FieldGroup className="gap-4">
            <Controller
                name="path"
                control={control}
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid || undefined}>
                        <FieldLabel htmlFor="seo-path" className="sr-only">Path</FieldLabel>
                        <InputGroup
                            className={cn(
                                "h-8 overflow-hidden rounded-md",
                                "bg-muted/35 shadow-none transition-colors",
                                "hover:bg-muted/55",
                                "has-[[data-slot=input-group-control]:focus-visible]:ring-0",
                            )}
                        >
                            <InputGroupAddon
                                align="inline-start"
                                className="gap-1.5 pl-2 text-muted-foreground/55"
                            >
                                <Link2 className="size-3.5 opacity-70" />
                                <span className="font-mono text-xs font-normal tracking-tight">
                                    /
                                </span>
                            </InputGroupAddon>
                            <InputGroupInput
                                {...field}
                                id="seo-path"
                                value={field.value ?? ""}
                                aria-label="Page path"
                                placeholder="page-path"
                                spellCheck={false}
                                autoComplete="off"
                                aria-invalid={fieldState.invalid}
                                className={cn(
                                    "h-8 min-w-0 px-1 pr-2.5 font-mono text-xs tracking-tight",
                                    "text-muted-foreground placeholder:text-muted-foreground/35",
                                    "focus-visible:text-foreground",
                                )}
                            />
                        </InputGroup>
                        <FieldDescription>
                            公开访问路径，仅小写字母、数字与连字符
                        </FieldDescription>
                        {fieldState.invalid && (
                            <FieldError errors={[fieldState.error]} />
                        )}
                    </Field>
                )}
            />

            <Controller
                name="seoTitle"
                control={control}
                render={({ field, fieldState }) => {
                    const length = field.value?.length ?? 0;
                    return (
                        <Field data-invalid={fieldState.invalid || undefined}>
                            <div className="flex items-baseline justify-between gap-2">
                                <FieldLabel htmlFor="seo-title">
                                    SEO Title
                                </FieldLabel>
                                <span
                                    className={cn(
                                        "text-xs tabular-nums text-muted-foreground",
                                        length > SEO_TITLE_MAX &&
                                            "text-destructive",
                                    )}
                                >
                                    {length}/{SEO_TITLE_MAX}
                                </span>
                            </div>
                            <Input
                                {...field}
                                id="seo-title"
                                value={field.value ?? ""}
                                aria-label="SEO Title"
                                placeholder={
                                    pageTitle?.trim() || "默认使用页面标题"
                                }
                                autoComplete="off"
                                maxLength={SEO_TITLE_MAX}
                                aria-invalid={fieldState.invalid}
                                className="h-8"
                            />
                            <FieldDescription>
                                留空则使用页面标题
                            </FieldDescription>
                            {fieldState.invalid && (
                                <FieldError errors={[fieldState.error]} />
                            )}
                        </Field>
                    );
                }}
            />

            <Controller
                name="description"
                control={control}
                render={({ field, fieldState }) => {
                    const length = field.value?.length ?? 0;
                    return (
                        <Field data-invalid={fieldState.invalid || undefined}>
                            <div className="flex items-baseline justify-between gap-2">
                                <FieldLabel htmlFor="seo-description">
                                    Meta Description
                                </FieldLabel>
                                <span
                                    className={cn(
                                        "text-xs tabular-nums text-muted-foreground",
                                        length > DESCRIPTION_MAX &&
                                            "text-destructive",
                                    )}
                                >
                                    {length}/{DESCRIPTION_MAX}
                                </span>
                            </div>
                            <Textarea
                                {...field}
                                id="seo-description"
                                value={field.value ?? ""}
                                aria-label="Meta Description"
                                placeholder={
                                    bodyExcerpt ||
                                    "简要描述页面内容，用于搜索结果摘要"
                                }
                                rows={3}
                                autoComplete="off"
                                maxLength={DESCRIPTION_MAX}
                                aria-invalid={fieldState.invalid}
                                className="min-h-20 resize-none field-sizing-content"
                            />
                            <FieldDescription>
                                留空则提交时使用正文摘要
                            </FieldDescription>
                            {fieldState.invalid && (
                                <FieldError errors={[fieldState.error]} />
                            )}
                        </Field>
                    );
                }}
            />
        </FieldGroup>
    );
}
