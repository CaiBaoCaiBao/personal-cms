import { PluginKey } from "@tiptap/pm/state";

export const TEXT_COLORS = [
    { id: "text-yellow", label: "Yellow", color: "#e67700" },
    { id: "text-green", label: "Green", color: "#2f9e44" },
    { id: "text-blue", label: "Blue", color: "#1971c2" },
    { id: "text-purple", label: "Purple", color: "#6741d9" },
    { id: "text-red", label: "Red", color: "#e03131" },
] as const;

export const HIGHLIGHT_COLORS = [
    { id: "highlight-yellow", label: "Yellow", color: "#ffc078" },
    { id: "highlight-green", label: "Green", color: "#8ce99a" },
    { id: "highlight-blue", label: "Blue", color: "#74c0fc" },
    { id: "highlight-purple", label: "Purple", color: "#b197fc" },
    { id: "highlight-red", label: "Red", color: "#ffa8a8" },
] as const;


// =============================================================================
// ============================ Plugin Key ====================================
// =============================================================================

export const CODE_TABS_ACTIVE_KEY = new PluginKey<Map<number, number>>("code-tabs-active-key");

export const CODE_TAB_LANGUAGES = [
    { id: "plaintext", label: "Plain text" },
    { id: "typescript", label: "TypeScript" },
    { id: "javascript", label: "JavaScript" },
    { id: "tsx", label: "TSX" },
    { id: "jsx", label: "JSX" },
    { id: "json", label: "JSON" },
    { id: "bash", label: "Bash" },
    { id: "css", label: "CSS" },
    { id: "html", label: "HTML" },
    { id: "sql", label: "SQL" },
    { id: "python", label: "Python" },
    { id: "go", label: "Go" },
    { id: "rust", label: "Rust" },
] as const;