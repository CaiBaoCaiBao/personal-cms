import "server-only";
import {
    CreateLongFormDTO,
    QueryLongFormDTO,
    UpdateLongFormDTO,
} from "@/schema/content/long-form.schema";
import { IdQueryDTO, PaginationDTO, SlugQueryDTO } from "@/schema/globals.schema";
import {
    ContentBaseDao,
    ContentBaseInput,
    ContentBodyDao,
    LongFormDao
} from "@/dao";
import { db } from "@/prisma/db";
import { BadRequestError, NotFoundError, generateSlug } from "@/lib";
import {
    LongFormEditVO,
    LongFormListVO,
    ContentBaseRow
} from "@/type/content.type";
import { JSONContent } from "@tiptap/core";
import { ContentStatus } from "@/type/globals.type";
import { ALLOWED } from "@/constant/long-form.constant";

export class LongFormService {

    static async createLongForm(dto: CreateLongFormDTO): Promise<string> {
        const { slug, id: contentId } = generateSlug(dto.title, {
            defaultSlug: dto.type,
            shortLength: 6
        });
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

    static async updateLongForm(id: IdQueryDTO, dto: UpdateLongFormDTO): Promise<string> {
        const existing = await ContentBaseDao.queryOne({ id });
        if (!existing) throw new NotFoundError("CONTENT", "long-form is not exist.");

        const nextStatus = dto.status ?? (existing.status as ContentStatus);
        if (dto.status != null) {
            this.assertTransition(existing.status as ContentStatus, dto.status);
        }

        let newSlug = existing.slug;
        if (dto.status === "DRAFT" && dto.title != null && dto.title !== existing.title) {
            const short = existing.slug.split('-').pop();
            newSlug = `${dto.title}-${short}`;
        }

        const timestamps =
            dto.status != null
                ? this.nextTimestamps(existing, dto.status)
                : { publishedAt: existing.publishedAt, archivedAt: existing.archivedAt };

        await db.transaction(async (tx) => {
            const basePatch: Partial<ContentBaseInput> = {
                ...(dto.title != null ? { title: dto.title } : {}),
                ...(newSlug !== existing.slug ? { slug: newSlug } : {}),
                ...(dto.status != null
                    ? {
                        status: nextStatus,
                        publishedAt: timestamps.publishedAt,
                        archivedAt: timestamps.archivedAt,
                    }
                    : {}),
            };
            if (Object.keys(basePatch).length > 0) {
                await ContentBaseDao.update(id, basePatch, tx.orm);
            }
            if (dto.htmlBody != null && dto.jsonBody != null) {
                await ContentBodyDao.update({
                    contentId: id,
                    htmlBody: dto.htmlBody,
                    jsonBody: dto.jsonBody,
                }, tx.orm);
            }
            if (dto.excerpt != null) {
                await LongFormDao.update({
                    contentId: id,
                    excerpt: dto.excerpt,
                }, tx.orm);
            }
        });
        return existing.slug;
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

    static async logicDelete(dto: IdQueryDTO): Promise<string> {
        const existing = await ContentBaseDao.queryOne({ id: dto });
        if (!existing) throw new NotFoundError("CONTENT", "The long-form is not exists.");
        if (existing.status === "ARCHIVED") throw new BadRequestError("CONTENT", "The long-form is already archived.");
        await ContentBaseDao.logicDelete(dto);
        return existing.title;
    }

    static async batchLogicDelete(dto: Array<IdQueryDTO>): Promise<string[]> {
        if (dto.length === 0) {
            throw new BadRequestError("CONTENT", "No long-forms selected.");
        }
        const existing = await ContentBaseDao.queryMany(dto);
        if (existing.length === 0) {
            throw new NotFoundError("CONTENT", "The long-forms are not exists.");
        }
        if (existing.length !== dto.length) {
            throw new NotFoundError("CONTENT", "Some long-forms are not exists.");
        }
        const archived = existing.find((item) => item.status === "ARCHIVED");
        if (archived) {
            throw new BadRequestError(
                "CONTENT",
                `The long-form "${archived.title}" is already archived.`,
            );
        }
        await db.transaction(async (tx) => {
            await Promise.all(
                existing.map((item) => ContentBaseDao.logicDelete(item.id, tx.orm)),
            );
        });
        return existing.map((item) => item.title);
    }

    static async remove(dto: IdQueryDTO): Promise<string> {
        const existing = await ContentBaseDao.queryOne({ id: dto });
        if (!existing) throw new NotFoundError("CONTENT", "The long-form is not exists.");
        if (existing.status === "ARCHIVED") throw new BadRequestError("CONTENT", "The long-form is already archived.");
        await ContentBaseDao.remove(dto);
        return existing.title;
    }

    static async batchRemove(dto: Array<IdQueryDTO>): Promise<string[]> {
        if (dto.length === 0) {
            throw new BadRequestError("CONTENT", "No long-forms selected.");
        }

        const existing = await ContentBaseDao.queryMany(dto);
        if (existing.length === 0) {
            throw new NotFoundError("CONTENT", "The long-forms are not exists.");
        }
        if (existing.length !== dto.length) {
            throw new NotFoundError("CONTENT", "Some long-forms are not exists.");
        }

        const archived = existing.find((item) => item.status === "ARCHIVED");
        if (archived) {
            throw new BadRequestError(
                "CONTENT",
                `The long-form "${archived.title}" is already archived.`,
            );
        }

        await db.transaction(async (tx) => {
            await Promise.all(
                existing.map((item) => (
                    ContentBodyDao.delete(item.id, tx.orm),
                    LongFormDao.delete(item.id, tx.orm),
                    ContentBaseDao.remove(item.id, tx.orm)
                )),
            );
        });

        return existing.map((item) => item.title);
    }

    static async batchArchive(dto: Array<IdQueryDTO>) {
        if (dto.length === 0) {
            throw new BadRequestError("CONTENT", "No long-forms selected.");
        }
        const existing = await ContentBaseDao.queryMany(dto);
        if (existing.length === 0) {
            throw new NotFoundError("CONTENT", "The long-forms are not exists.");
        }
        if (existing.length !== dto.length) {
            throw new NotFoundError("CONTENT", "Some long-forms are not exists.");
        }

        for (const item of existing) {
            this.assertTransition(item.status as ContentStatus, "ARCHIVED");
        }

        await db.transaction(async (tx) => {
            await Promise.all(
                existing.map((item) => {
                    const timestamps = this.nextTimestamps(item, "ARCHIVED");
                    return ContentBaseDao.update(
                        item.id,
                        {
                            status: "ARCHIVED",
                            publishedAt: timestamps.publishedAt,
                            archivedAt: timestamps.archivedAt,
                        },
                        tx.orm,
                    );
                }),
            );
        });

        return existing.map((item) => item.title);
    }

    static async batchRestore(dto: Array<IdQueryDTO>) {
        if (dto.length === 0) {
            throw new BadRequestError("CONTENT", "No long-forms selected.");
        }
        const existing = await ContentBaseDao.queryMany(dto);
        if (existing.length === 0) {
            throw new NotFoundError("CONTENT", "The long-forms are not exists.");
        }
        if (existing.length !== dto.length) {
            throw new NotFoundError("CONTENT", "Some long-forms are not exists.");
        }

        for (const item of existing) {
            this.assertTransition(item.status as ContentStatus, "PUBLISHED");
        }

        await db.transaction(async (tx) => {
            await Promise.all(
                existing.map((item) => {
                    const timestamps = this.nextTimestamps(item, "PUBLISHED");
                    return ContentBaseDao.update(
                        item.id,
                        {
                            status: "PUBLISHED",
                            publishedAt: timestamps.publishedAt,
                            archivedAt: timestamps.archivedAt,
                        },
                        tx.orm,
                    );
                }),
            );
        });

        return existing.map((item) => item.title);
    }

    private static assertTransition(from: ContentStatus, to: ContentStatus) {
        if (!ALLOWED[from].includes(to)) {
            throw new BadRequestError("CONTENT", `不能从 ${from} 转到 ${to}`);
        }
    }

    private static nextTimestamps(existing: ContentBaseRow, nextStatus: ContentStatus) {
        let { publishedAt, archivedAt } = existing;

        // 草稿首发或归档恢复：已有 publishedAt 则保留首次发布时间
        if (existing.status !== "PUBLISHED" && nextStatus === "PUBLISHED") {
            publishedAt = publishedAt ?? new Date();
        }
        if (nextStatus === "ARCHIVED") {
            archivedAt = new Date();
        }
        if (existing.status === "ARCHIVED" && nextStatus === "PUBLISHED") {
            archivedAt = null;
        }

        return { publishedAt, archivedAt };
    }
}