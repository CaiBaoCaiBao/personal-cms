"use client";

import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";
import {
    InputGroup,
    InputGroupInput,
    InputGroupAddon,
    InputGroupButton,
} from "@/components/ui/input-group";
import { ReplaceIcon } from "lucide-react";
import type { FindAndReplaceFieldsProps } from "./types";

type ReplaceFieldProps = FindAndReplaceFieldsProps & {
    open: boolean;
    onOpenChange: (open: boolean) => void;
};

export function ReplaceField({ editor, state, open, onOpenChange }: ReplaceFieldProps) {
    return (
        <Collapsible open={open} onOpenChange={onOpenChange}>
            <CollapsibleContent>
                <InputGroup>
                    <InputGroupInput
                        aria-label="Replace"
                        placeholder="Replace"
                        value={state.replaceTerm}
                        onChange={(event) =>
                            editor.commands.setReplaceTerm(event.currentTarget.value)
                        }
                        onKeyDown={(event) => {
                            if (event.key !== "Enter") return;
                            event.preventDefault();
                            editor.commands.replace();
                        }}
                    />
                    <InputGroupAddon align="inline-end">
                        <InputGroupButton
                            size="icon-sm"
                            disabled={state.resultCount === 0}
                            onClick={() => editor.commands.replace()}
                            aria-label="Replace"
                        >
                            <ReplaceIcon />
                        </InputGroupButton>
                        <InputGroupButton
                            size="sm"
                            disabled={state.resultCount === 0}
                            onClick={() => editor.commands.replaceAll()}
                        >
                            All
                        </InputGroupButton>
                    </InputGroupAddon>
                </InputGroup>
            </CollapsibleContent>
        </Collapsible>
    );
}
