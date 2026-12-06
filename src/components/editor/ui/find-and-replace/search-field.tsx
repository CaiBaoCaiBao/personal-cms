"use client";

import type { RefObject } from "react";
import {
    InputGroup,
    InputGroupInput,
    InputGroupAddon,
    InputGroupButton,
    InputGroupText,
} from "@/components/ui/input-group";
import { CaseSensitiveIcon, WholeWordIcon, ChevronUpIcon, ChevronDownIcon } from "lucide-react";
import type { FindAndReplaceFieldsProps } from "./types";

type SearchFieldProps = FindAndReplaceFieldsProps & {
    searchRef: RefObject<HTMLInputElement | null>;
    searchRowRef: RefObject<HTMLDivElement | null>;
};

export function SearchField({
    editor,
    state,
    searchRef,
    searchRowRef,
}: SearchFieldProps) {
    return (
        <InputGroup ref={searchRowRef}>
            <InputGroupInput
                ref={searchRef}
                aria-label="Search"
                placeholder="Search"
                value={state.searchTerm}
                onChange={(event) => editor.commands.setSearchTerm(event.currentTarget.value)}
                onKeyDown={(event) => {
                    if (event.key !== "Enter") return;
                    event.preventDefault();
                    if (event.shiftKey) editor.commands.goToPreviousResult();
                    else editor.commands.goToNextResult();
                }}
            />
            <InputGroupAddon align="inline-end">
                <InputGroupText>{state.resultLabel}</InputGroupText>
                <InputGroupButton
                    size="icon-sm"
                    variant={state.caseSensitive ? "secondary" : "ghost"}
                    aria-pressed={state.caseSensitive}
                    data-active={state.caseSensitive || undefined}
                    onClick={() => editor.commands.setCaseSensitive(!state.caseSensitive)}
                >
                    <CaseSensitiveIcon />
                </InputGroupButton>
                <InputGroupButton
                    size="icon-sm"
                    variant={state.wholeWord ? "secondary" : "ghost"}
                    aria-pressed={state.wholeWord}
                    data-active={state.wholeWord || undefined}
                    onClick={() => editor.commands.setWholeWord(!state.wholeWord)}
                >
                    <WholeWordIcon />
                </InputGroupButton>
                <InputGroupButton
                    size="icon-sm"
                    disabled={state.resultCount === 0}
                    onClick={() => editor.commands.goToPreviousResult()}
                >
                    <ChevronUpIcon />
                </InputGroupButton>
                <InputGroupButton
                    size="icon-sm"
                    disabled={state.resultCount === 0}
                    onClick={() => editor.commands.goToNextResult()}
                >
                    <ChevronDownIcon />
                </InputGroupButton>
            </InputGroupAddon>
        </InputGroup>
    );
}
