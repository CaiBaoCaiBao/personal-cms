import getSlug from "speakingurl";
import { pinyin } from "pinyin-pro";
import { uuidv7 } from "uuidv7";

export function generateSlug(
    text: string,
    options?: {
        defaultSlug?: string;
        shortLength?: number;
    }
): {
    slug: string,
    id: string
} {
    const parts = pinyin(text, {
        toneType: "none",
        type: "array",
        nonZh: "consecutive",
    }) as string[];
    const id = uuidv7();
    let defaultSlug = id;
    let short = '';
    if (options) {
        if (options.defaultSlug && options.defaultSlug.length > 0) {
            defaultSlug = options.defaultSlug;
        }
        if (options.shortLength && options.shortLength > 0) {
            short = id.replaceAll("-", "").slice(-options.shortLength);
        }
    }
    const baseSlug = getSlug(
        parts.join(" "),
        { separator: '-', truncate: 60, }
    ) || defaultSlug.toLowerCase();
    if (short.length > 0) {
        return {
            slug: `${baseSlug}-${short}`,
            id: id
        };
    }
    return {
        slug: baseSlug,
        id: id
    };
}