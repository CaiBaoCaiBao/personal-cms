import "server-only";
import {
    CreateLongFormDTO,
    QueryLongFormDTO,
} from "@/schema/content/long-form.schema";
import { PaginationDTO, SlugQueryDTO } from "@/schema/globals.schema";
import {
    ContentBaseDao,
    ContentBodyDao,
    LongFormDao
} from "@/dao";
import { db } from "@/prisma/db";
import { NotFoundError } from "@/lib";
import {
    LongFormEditVO,
    LongFormListVO
} from "@/type/content.type";
import getSlug from "speakingurl";
import { JSONContent } from "@tiptap/core";
import { pinyin } from "pinyin-pro";
import { uuidv7 } from "uuidv7";

export class ContentService {

    static async createContent(dto: CreateLongFormDTO): Promise<string> {
        const parts = pinyin(dto.title, {
            toneType: "none",
            type: "array",
            nonZh: "consecutive",
        }) as string[];
        const baseSlug = getSlug(
            parts.join(" "),
            { separator: '-', truncate: 60, }
        ) || dto.type.toLowerCase();
        const contentId = uuidv7();
        const short = contentId.replaceAll("-", "").slice(-6);
        const slug = `${baseSlug}-${short}`;
        await db.transaction(async (tx) => {
            await ContentBaseDao.insert({
                id: contentId,
                title: dto.title,
                slug: slug,
                type: dto.type,
                status: dto.status,
                archivedAt: null,
                publishedAt: dto.status === 'PUBLISHED' ? new Date() : null
            }, tx.orm);
            await ContentBodyDao.insert({
                contentId: contentId,
                htmlBody: dto.htmlBody,
                jsonBody: dto.jsonBody
            }, tx.orm)
            await LongFormDao.insert({
                contentId: contentId,
                excerpt: dto.excerpt ?? dto.title,
            }, tx.orm)
        });
        return slug;
    }

    static async lists(dto: QueryLongFormDTO, page: PaginationDTO): Promise<{
        list: LongFormListVO[];
        total: number;
    }> {
        const { field, order, ...query } = dto;
        const { list, total } = await ContentBaseDao.query({
            ...query,
            sorts: field ? [{ field, order }] : undefined,
        }, page);
        if (list.length === 0) {
            return { list: [], total };
        }
        const contentIds = list.map((item) => item.id);

        const longForms = await LongFormDao.query(contentIds);
        const longFormById = new Map(longForms.map((item) => [item.contentId, item]));

        const longFormList = list.map((item) => {
            const longForm = longFormById.get(item.id);
            return {
                ...item,
                excerpt: longForm?.excerpt ?? '',
            };
        })

        return { list: longFormList, total };
    }

    static async getEditItem(dto: SlugQueryDTO): Promise<LongFormEditVO> {
        const item = await ContentBaseDao.queryOne({ slug: dto });
        if (!item) throw new NotFoundError("CONTENT", "The long-form is not exists.");
        const [body, longForm] = await Promise.all([
            ContentBodyDao.queryOne(item.id),
            LongFormDao.queryOne(item.id)
        ])
        return {
            ...item,
            body: body?.jsonBody as JSONContent,
            excerpt: longForm?.excerpt ?? '',
        }
    }
}