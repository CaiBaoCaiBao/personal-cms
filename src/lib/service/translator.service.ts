import "server-only";
import { serverEnvConfig } from "@/config/server-env.config";
import OpenAI from "openai";
import { LangQueryDTO } from "@/schema/global.schema";
import {
    applyTranslatedTexts,
    BadGatewayError,
    extractTranslatableTexts,
} from "../utils";
import { generateHtmlBody, splitByTokens } from "../utils/server";
import type { JSONContent } from "@tiptap/core";

const MODULE = "TRANSLATOR" as const;
const QWEN_LANG = {
    cn: "Chinese",
    tw: "Traditional Chinese",
    en: "English",
    vi: "Vietnamese",
} as const;

export type TranslateContentInput = {
    title: string;
    description: string | null;
    seoTitle: string | null;
    jsonBody: unknown;
};

export type TranslateContentResult = {
    title: string;
    description: string | null;
    seoTitle: string | null;
    jsonBody: JSONContent;
    htmlBody: string;
};

export class TranslatorService {
    private static readonly apiKey = serverEnvConfig["open-platform"].qwen.apiKey;
    private static readonly apiUrl = serverEnvConfig["open-platform"].qwen.url;
    private static readonly lowerApiUrl = serverEnvConfig["open-platform"]["zhi-pu"].url;
    private static readonly lowerApiKey = serverEnvConfig["open-platform"]["zhi-pu"].apiKey;

    private static readonly openai = new OpenAI({
        apiKey: this.apiKey,
        baseURL: this.apiUrl,
    });

    private static readonly glm = new OpenAI({
        apiKey: this.lowerApiKey,
        baseURL: this.lowerApiUrl,
    });

    static async QwenTranslateText(text: string, origin: LangQueryDTO, target: LangQueryDTO) {
        const body = {
            model: "qwen-mt-flash",
            messages: [
                { role: "user" as const, content: text },
            ],
            translation_options: {
                source_lang: QWEN_LANG[origin],
                target_lang: QWEN_LANG[target],
            },
        };
        const response = await this.openai.chat.completions.create(body);
        const content = response.choices[0]?.message.content?.trim();
        if (!content) {
            throw new BadGatewayError(MODULE, "翻译结果为空");
        }
        return content;
    }

    static async GlmTranslateText(text: string, origin: LangQueryDTO, target: LangQueryDTO) {
        const body = {
            model: "glm-4.7-flash",
            messages: [
                {
                    role: "system" as const,
                    content: `Translate the user text from ${QWEN_LANG[origin]} to ${QWEN_LANG[target]}. Output only the translation.`,
                },
                { role: "user" as const, content: text },
            ],
            max_tokens: 8192,
            thinking: { type: "disabled" as const },
        };
        const response = await this.glm.chat.completions.create(body);
        const content = response.choices[0]?.message.content?.trim();
        if (!content) {
            throw new BadGatewayError(MODULE, "翻译结果为空");
        }
        return content;
    }

    static async translateText(text: string, origin: LangQueryDTO, target: LangQueryDTO) {
        if (!text.trim()) return text;
        try {
            return await this.QwenTranslateText(text, origin, target);
        } catch {
            try {
                return await this.GlmTranslateText(text, origin, target);
            } catch (error) {
                throw new BadGatewayError(MODULE, "翻译失败", { cause: error });
            }
        }
    }

    private static async translateLongText(
        text: string,
        origin: LangQueryDTO,
        target: LangQueryDTO,
    ) {
        const chunks = await splitByTokens(text);
        const translatedChunks: string[] = [];
        for (const chunk of chunks) {
            translatedChunks.push(
                await this.translateText(chunk, origin, target),
            );
        }
        return translatedChunks.join("");
    }

    static async translateContent(
        input: TranslateContentInput,
        origin: LangQueryDTO,
        target: LangQueryDTO,
    ): Promise<TranslateContentResult> {
        const title = await this.translateLongText(input.title, origin, target);
        const description = input.description
            ? await this.translateLongText(input.description, origin, target)
            : input.description;
        const seoTitle = input.seoTitle
            ? await this.translateLongText(input.seoTitle, origin, target)
            : input.seoTitle;

        const extracted = extractTranslatableTexts(input.jsonBody);
        const translatedTexts: string[] = [];
        for (const text of extracted.texts) {
            translatedTexts.push(await this.translateLongText(text, origin, target));
        }

        const jsonBody = applyTranslatedTexts(extracted, translatedTexts);
        const htmlBody = generateHtmlBody(jsonBody);

        return {
            title,
            description,
            seoTitle,
            jsonBody,
            htmlBody,
        };
    }
}
