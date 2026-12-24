import "server-only";
import { AutoTokenizer, type PreTrainedTokenizer } from "@huggingface/transformers";

const MODEL_ID = "Qwen/Qwen3-0.6B" as const;
const MAX_TOKENS = 6000 as const;

let tokenizerPromise: Promise<PreTrainedTokenizer> | null = null;

function getTokenizer() {
    tokenizerPromise ??= AutoTokenizer.from_pretrained(MODEL_ID);
    return tokenizerPromise;
}

async function countQwenTokens(text: string) {
    const tokenizer = await getTokenizer();
    return tokenizer.encode(text, { add_special_tokens: false }).length;
}

async function splitOversizedChunk(text: string, maxTokens: number) {
    const parts: string[] = [];
    let rest = text;
    while (rest) {
        if ((await countQwenTokens(rest)) <= maxTokens) {
            parts.push(rest);
            break;
        }
        let lo = 1;
        let hi = rest.length;
        let best = 1;
        while (lo <= hi) {
            const mid = Math.floor((lo + hi) / 2);
            if ((await countQwenTokens(rest.slice(0, mid))) <= maxTokens) {
                best = mid;
                lo = mid + 1;
            } else {
                hi = mid - 1;
            }
        }
        parts.push(rest.slice(0, best));
        rest = rest.slice(best);
    }
    return parts;
}

export async function splitByTokens(text: string, maxTokens = MAX_TOKENS) {
    if (await countQwenTokens(text) <= maxTokens) return [text];
    const sentences = text.split(/(?<=[。！？.!?；;\n])/);
    const chunks: string[] = [];
    let current = "";
    for (const sentence of sentences) {
        const next = current + sentence;
        if (current && (await countQwenTokens(next)) > maxTokens) {
            chunks.push(current);
            current = sentence;
        } else {
            current = next;
        }
    }
    if (current) chunks.push(current);
    const result: string[] = [];
    for (const chunk of chunks) {
        if ((await countQwenTokens(chunk)) <= maxTokens) {
            result.push(chunk);
        } else {
            result.push(...(await splitOversizedChunk(chunk, maxTokens)));
        }
    }
    return result;
}