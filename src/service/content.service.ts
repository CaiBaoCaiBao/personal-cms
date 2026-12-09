import "server-only";
import {
    CreateLongFormDTO,
    QueryLongFormDTO,
} from "@/schema/content/long-form.schema";
import { PaginationDTO } from "@/schema/globals.schema";
import {
    ContentBaseDao,
    ContentBodyDao,
    LongFormDao
} from "@/dao";
import { db } from "@/prisma/db";
import getSlug from "speakingurl";
import { ConflictError } from "@/lib/errors/app-error";
import { LongFormListVO } from "@/type/content.type";

export class ContentService {
    static readonly MAX_SLUG_ATTEMPTS = 100 as const;
    static readonly SLUG_CONSTRAINT = "content_base_slug_key" as const; // 约束名
    static async createContent(dto: CreateLongFormDTO): Promise<string> {
        const baseSlug = getSlug(dto.title, { separator: '-' });
        let created: string = "";
        for (let attempt = 1; attempt <= this.MAX_SLUG_ATTEMPTS; attempt++) {
            const slug = attempt === 1 ? baseSlug : `${baseSlug}-${attempt}`;
            try {
                created = await db.transaction(async (tx) => {
                    const contentId = await ContentBaseDao.insert({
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
                    return contentId;
                })
            } catch (error) {
                if (!this.isSlugConflict(error) || attempt === this.MAX_SLUG_ATTEMPTS) {
                    throw error;
                }
            }
        }
        return created;
    }

    static async lists(dto: QueryLongFormDTO, page: PaginationDTO): Promise<{
        list: LongFormListVO[];
        total: number;
    }> {
        const { list, total } = await ContentBaseDao.query(dto, page);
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

    private static isSlugConflict(error: unknown): boolean {
        if (!(error instanceof ConflictError)) return false;

        const details = error.details;
        return (
            typeof details === "object" &&
            details !== null &&
            "constraint" in details &&
            details.constraint === this.SLUG_CONSTRAINT
        );
    }
}