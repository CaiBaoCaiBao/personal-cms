import "server-only";
import { pageSchema, PageOutputSchema } from "@/schema/content/page.schema";
import { db, type Tx } from "@/prisma/db";
import {
    ContentBaseDao,
    ContentLocalDao,
    ContentBodyDao,
    PageDao,
    ContentLocalSnapshotDao,
    ContentBodySnapshotDao,
    ContentLocalInput,
    ContentBodyInput
} from "@/lib/dao";
import {
    BadRequestError,
    ConflictError,
    NotFoundError,
} from "@/lib/utils";
import { IdQueryDTO, LangQueryDTO, PaginationQueryDTO } from "@/schema/global.schema";
import { LANG_MAP } from "@/constant/lang.constant";
import type { ContentStatus } from "@/type/globals.type";
import type {
    PageDetailVO,
    PageListItemVO,
    PageListResult,
    PagePublishedListItemVO,
    PagePublishedVO,
} from "@/type/content.type";
import { TranslatorService } from "./translator.service";

const MODULE = "CONTENT_PAGE" as const;
const TYPE = "page" as const;


export class PageService {

    /** @description 新建一篇，并写入当前语言 */
    static async create(dto: PageOutputSchema) {

        await db.transaction(async (tx) => {
            const existing = await PageDao.queryByPath(dto.path, MODULE, tx.orm);
            if (existing) throw new ConflictError(MODULE, `路径 ${dto.path} 已被占用`);
            const now = new Date();
            const contentId = await ContentBaseDao.insert({
                type: TYPE,
                archivedAt: null,
                deletedAt: null,
                publishedAt: dto.status === "published" ? now : null,
            }, MODULE, tx.orm);

            const path = dto.path ? dto.path : `${dto.status}_${TYPE}-${contentId.slice(-6)}`
            await PageDao.insert({
                contentId,
                path: path,
            }, MODULE, tx.orm);
            await ContentLocalDao.insert({
                contentId,
                locale: dto.locale,
                status: dto.status.toLowerCase(),
                title: dto.title,
                description: dto.description,
                seoTitle: dto.seoTitle,
                sourcePublishedAt: null,
            }, MODULE, tx.orm);
            await ContentBodyDao.insert({
                contentId,
                locale: dto.locale,
                htmlBody: dto.htmlBody,
                jsonBody: dto.jsonBody,
            }, MODULE, tx.orm);
            if (dto.status === "published") {
                await ContentLocalSnapshotDao.insert({
                    contentId,
                    locale: dto.locale,
                    title: dto.title,
                    description: dto.description,
                    seoTitle: dto.seoTitle,
                    publishedAt: now,
                    sourcePublishedAt: null,
                }, MODULE, tx.orm);
                await ContentBodySnapshotDao.insert({
                    contentId,
                    locale: dto.locale,
                    htmlBody: dto.htmlBody,
                    jsonBody: dto.jsonBody,
                    publishedAt: now,
                }, MODULE, tx.orm);
            }
        })
    }

    /** @description 按需翻译 */
    static async translate(
        contentId: IdQueryDTO,
        origin: LangQueryDTO,
        target: LangQueryDTO
    ) {
        if (origin === target) {
            throw new BadRequestError(MODULE, "源语言和目标语言不能相同");
        }

        const content = await ContentBaseDao.queryOne(contentId, MODULE);
        if (!content) throw new NotFoundError(MODULE, `该内容不存在`);
        if (content.deletedAt) throw new NotFoundError(MODULE, `无法翻译已收入回收站中的页面`);
        if (content.archivedAt) throw new BadRequestError(MODULE, "无法翻译已归档的页面");
        if (content.type !== TYPE) throw new NotFoundError(MODULE, `该内容不存在`);

        const originSnapshot = await ContentLocalSnapshotDao.queryOne(contentId, origin, MODULE);
        const originBodySnapshot = await ContentBodySnapshotDao.queryOne(contentId, origin, MODULE);
        if (!originSnapshot || !originBodySnapshot) {
            throw new NotFoundError(MODULE, `该页面的${LANG_MAP[origin]}版本不存在`);
        }

        const local = await ContentLocalDao.queryOne(contentId, target, MODULE);
        if (
            local?.sourcePublishedAt &&
            local.sourcePublishedAt.getTime() === originSnapshot.publishedAt.getTime()
        ) return;

        const body = await ContentBodyDao.queryOne(contentId, target, MODULE);
        const translated = await TranslatorService.translateContent({
            title: originSnapshot.title,
            description: originSnapshot.description,
            seoTitle: originSnapshot.seoTitle,
            jsonBody: originBodySnapshot.jsonBody,
        }, origin, target);

        await db.transaction(async (tx) => {
            if (local) {
                await ContentLocalDao.update(contentId, target, {
                    status: "draft",
                    title: translated.title,
                    description: translated.description,
                    seoTitle: translated.seoTitle,
                    sourcePublishedAt: originSnapshot.publishedAt,
                }, MODULE, tx.orm);
            } else {
                await ContentLocalDao.insert({
                    contentId,
                    locale: target,
                    status: "draft",
                    title: translated.title,
                    description: translated.description,
                    seoTitle: translated.seoTitle,
                    sourcePublishedAt: originSnapshot.publishedAt,
                }, MODULE, tx.orm);
            }

            if (body) {
                await ContentBodyDao.update(contentId, target, {
                    htmlBody: translated.htmlBody,
                    jsonBody: translated.jsonBody,
                }, MODULE, tx.orm);
            } else {
                await ContentBodyDao.insert({
                    contentId,
                    locale: target,
                    htmlBody: translated.htmlBody,
                    jsonBody: translated.jsonBody,
                }, MODULE, tx.orm);
            }
        });
    }

    /** @description 保存当前语言草稿 */
    static async saveDraft(
        contentId: IdQueryDTO,
        lang: LangQueryDTO,
        dto: Partial<Omit<PageOutputSchema, "status" | "locale">>
    ) {
        await db.transaction(async (tx) => {
            const existing = await ContentBaseDao.queryOne(contentId, MODULE, tx.orm);
            if (!existing || existing.type !== TYPE) throw new NotFoundError(MODULE, "该页面不存在");
            if (existing.deletedAt) throw new NotFoundError(MODULE, "无法保存已收入回收站中的页面");
            if (existing.archivedAt) throw new BadRequestError(MODULE, "无法保存已归档的页面");

            const localInput: Partial<ContentLocalInput> = {
                status: "draft",
                title: dto.title,
                description: dto.description,
                seoTitle: dto.seoTitle,
            }
            await ContentLocalDao.update(contentId, lang, localInput, MODULE, tx.orm);
            const bodyInput: Partial<ContentBodyInput> = {
                htmlBody: dto.htmlBody,
                jsonBody: dto.jsonBody,
            }
            await ContentBodyDao.update(contentId, lang, bodyInput, MODULE, tx.orm);
            if (dto.path) {
                const page = await PageDao.queryByPath(dto.path, MODULE, tx.orm);
                if (page) throw new ConflictError(MODULE, `路径 ${dto.path} 已被占用`);
                await PageDao.update(contentId, { path: dto.path }, MODULE, tx.orm);
            }
        })
    }

    /** @description 发布当前语言 */
    static async publish(
        contentId: IdQueryDTO,
        lang: LangQueryDTO,
        dto: Partial<Omit<PageOutputSchema, "status" | "locale">> = {},
    ) {
        await db.transaction(async (tx) => {
            const existing = await ContentBaseDao.queryOne(contentId, MODULE, tx.orm);
            if (!existing || existing.type !== TYPE) throw new NotFoundError(MODULE, "该页面不存在");
            if (existing.deletedAt) throw new NotFoundError(MODULE, "无法发布已收入回收站中的页面");

            const page = await PageDao.queryOne(contentId, MODULE, tx.orm);
            if (!page) throw new NotFoundError(MODULE, "该页面不存在");

            const local = await ContentLocalDao.queryOne(contentId, lang, MODULE, tx.orm);
            const body = await ContentBodyDao.queryOne(contentId, lang, MODULE, tx.orm);
            if (!local || !body) {
                throw new NotFoundError(MODULE, `该页面的${LANG_MAP[lang]}版本不存在`);
            }
            if (existing.archivedAt || local.status === "archived") {
                throw new BadRequestError(MODULE, "已归档的页面需要先取消归档再发布");
            }

            const parsed = pageSchema.safeParse({
                type: TYPE,
                status: "published",
                locale: lang,
                path: dto.path ?? page.path,
                title: dto.title ?? local.title,
                description: dto.description ?? local.description ?? "",
                seoTitle: dto.seoTitle ?? local.seoTitle ?? "",
                htmlBody: dto.htmlBody ?? body.htmlBody,
                jsonBody: dto.jsonBody ?? body.jsonBody,
            });
            if (!parsed.success) {
                throw new BadRequestError(
                    MODULE,
                    parsed.error.issues[0]?.message ?? "发布内容不符合要求",
                );
            }

            if (parsed.data.path !== page.path) {
                const occupied = await PageDao.queryByPath(parsed.data.path, MODULE, tx.orm);
                if (occupied) throw new ConflictError(MODULE, `路径 ${parsed.data.path} 已被占用`);
                await PageDao.update(contentId, { path: parsed.data.path }, MODULE, tx.orm);
            }

            const now = new Date();

            await ContentLocalDao.update(contentId, lang, {
                status: "published",
                title: parsed.data.title,
                description: parsed.data.description,
                seoTitle: parsed.data.seoTitle,
                sourcePublishedAt: local.sourcePublishedAt,
            }, MODULE, tx.orm);
            await ContentBodyDao.update(contentId, lang, {
                htmlBody: parsed.data.htmlBody,
                jsonBody: parsed.data.jsonBody,
            }, MODULE, tx.orm);
            await ContentLocalSnapshotDao.upsert({
                contentId,
                locale: lang,
                title: parsed.data.title,
                description: parsed.data.description,
                seoTitle: parsed.data.seoTitle,
                publishedAt: now,
                sourcePublishedAt: local.sourcePublishedAt,
            }, MODULE, tx.orm);
            await ContentBodySnapshotDao.upsert({
                contentId,
                locale: lang,
                htmlBody: parsed.data.htmlBody,
                jsonBody: parsed.data.jsonBody,
                publishedAt: now,
            }, MODULE, tx.orm);
        });
    }

    /** @description 后台读取当前语言编辑稿 */
    static async get(
        contentId: IdQueryDTO,
        lang: LangQueryDTO,
        deleted = false,
    ): Promise<PageDetailVO> {
        const content = await ContentBaseDao.queryOne(contentId, MODULE, db.orm, deleted);
        if (!content || content.type !== TYPE) throw new NotFoundError(MODULE, "该页面不存在");
        if (deleted && !content.deletedAt) throw new NotFoundError(MODULE, "回收站中不存在该页面");

        const page = await PageDao.queryOne(contentId, MODULE);
        const local = await ContentLocalDao.queryOne(contentId, lang, MODULE);
        const body = await ContentBodyDao.queryOne(contentId, lang, MODULE);
        if (!page || !local || !body) {
            throw new NotFoundError(MODULE, `该页面的${LANG_MAP[lang]}版本不存在`);
        }

        const snapshot = await ContentLocalSnapshotDao.queryOne(contentId, lang, MODULE);

        return {
            id: content.id,
            type: content.type,
            path: page.path,
            locale: local.locale,
            status: local.status,
            title: local.title,
            description: local.description,
            seoTitle: local.seoTitle,
            sourcePublishedAt: local.sourcePublishedAt,
            htmlBody: body.htmlBody,
            jsonBody: body.jsonBody,
            publishedAt: content.publishedAt,
            archivedAt: content.archivedAt,
            deletedAt: content.deletedAt,
            createdAt: content.createdAt,
            updatedAt: content.updatedAt,
            snapshotPublishedAt: snapshot?.publishedAt ?? null,
            hasUnpublishedChanges: Boolean(snapshot) && local.status !== "published",
        };
    }

    /** @description 前台按路径读取当前语言快照 */
    static async getPublished(
        path: string,
        lang: LangQueryDTO,
    ): Promise<PagePublishedVO> {
        const page = await PageDao.queryByPath(path, MODULE);
        if (!page) throw new NotFoundError(MODULE, "该页面不存在");

        const content = await ContentBaseDao.queryOne(page.contentId, MODULE);
        if (!content || content.type !== TYPE || content.archivedAt) {
            throw new NotFoundError(MODULE, "该页面不存在");
        }

        const localSnapshot = await ContentLocalSnapshotDao.queryOne(page.contentId, lang, MODULE);
        const bodySnapshot = await ContentBodySnapshotDao.queryOne(page.contentId, lang, MODULE);
        if (!localSnapshot || !bodySnapshot) {
            throw new NotFoundError(MODULE, `该页面的${LANG_MAP[lang]}版本不存在`);
        }

        return {
            id: content.id,
            path: page.path,
            locale: lang,
            title: localSnapshot.title,
            description: localSnapshot.description,
            seoTitle: localSnapshot.seoTitle,
            htmlBody: bodySnapshot.htmlBody,
            jsonBody: bodySnapshot.jsonBody,
            publishedAt: localSnapshot.publishedAt,
        };
    }

    /** @description 后台分页列表，读取当前语言编辑稿 */
    static async list(
        query: {
            lang: LangQueryDTO;
            status?: ContentStatus;
            title?: string;
            deleted?: boolean;
            archived?: boolean;
        },
        page: PaginationQueryDTO,
    ): Promise<PageListResult<PageListItemVO>> {
        const deleted = query.deleted ?? false;
        const archived = deleted ? query.archived : (query.archived ?? false);

        let ids: string[] | undefined;
        if (query.status || query.title) {
            const matched = await ContentLocalDao.queryMany({
                locales: [query.lang],
                status: query.status,
                title: query.title,
            }, MODULE);
            ids = matched.map((local) => local.contentId);
            if (ids.length === 0) return { list: [], total: 0 };
        }

        const { rows, total } = await ContentBaseDao.queryMany(
            {
                ids: ids ?? [],
                type: TYPE,
                deleted,
                archived,
            },
            [{ field: "updatedAt", direction: "desc" }],
            page,
            MODULE,
        );
        if (rows.length === 0) return { list: [], total };

        const contentIds = rows.map((row) => row.id);
        const [pages, locals, snapshots] = await Promise.all([
            PageDao.queryMany({ contentIds }, MODULE),
            ContentLocalDao.queryMany({ contentIds, locales: [query.lang] }, MODULE),
            ContentLocalSnapshotDao.queryMany({ contentIds, locales: [query.lang] }, MODULE),
        ]);

        const pageMap = new Map(pages.map((item) => [item.contentId, item]));
        const localMap = new Map(locals.map((item) => [item.contentId, item]));
        const snapshotMap = new Map(snapshots.map((item) => [item.contentId, item]));

        return {
            total,
            list: rows.map((row) => {
                const local = localMap.get(row.id);
                const snapshot = snapshotMap.get(row.id);
                return {
                    id: row.id,
                    path: pageMap.get(row.id)?.path ?? "",
                    locale: query.lang,
                    status: local?.status ?? null,
                    title: local?.title ?? snapshot?.title ?? null,
                    publishedAt: row.publishedAt,
                    snapshotPublishedAt: snapshot?.publishedAt ?? null,
                    archivedAt: row.archivedAt,
                    deletedAt: row.deletedAt,
                    updatedAt: row.updatedAt,
                    hasSnapshot: Boolean(snapshot),
                };
            }),
        };
    }

    /** @description 前台分页列表，只返回当前语言已有快照的页面 */
    static async listPublished(
        lang: LangQueryDTO,
        page: PaginationQueryDTO,
    ): Promise<PageListResult<PagePublishedListItemVO>> {
        const snapshots = await ContentLocalSnapshotDao.queryMany({ locales: [lang] }, MODULE);
        if (snapshots.length === 0) return { list: [], total: 0 };

        const contentIds = snapshots.map((snapshot) => snapshot.contentId);
        const { rows } = await ContentBaseDao.queryMany(
            {
                ids: contentIds,
                type: TYPE,
                deleted: false,
                archived: false,
            },
            [{ field: "publishedAt", direction: "desc" }],
            { pageIndex: 0, pageSize: contentIds.length },
            MODULE,
        );

        const visibleIds = new Set(rows.map((row) => row.id));
        const pages = await PageDao.queryMany({ contentIds: [...visibleIds] }, MODULE);
        const pageMap = new Map(pages.map((item) => [item.contentId, item]));
        const snapshotMap = new Map(snapshots.map((item) => [item.contentId, item]));

        const list = rows.flatMap((row) => {
            const snapshot = snapshotMap.get(row.id);
            const path = pageMap.get(row.id)?.path;
            if (!snapshot || !path) return [];
            return [{
                id: row.id,
                path,
                locale: lang,
                title: snapshot.title,
                description: snapshot.description,
                seoTitle: snapshot.seoTitle,
                publishedAt: snapshot.publishedAt,
            }];
        });

        const start = page.pageIndex * page.pageSize;
        return {
            total: list.length,
            list: list.slice(start, start + page.pageSize),
        };
    }

    /** @description 批量归档整篇页面，不区分语言 */
    static async archive(contentIds: Array<IdQueryDTO>) {
        const ids = [...new Set(contentIds)];
        if (ids.length === 0) return;

        await db.transaction(async (tx) => {
            const rows = await this.queryPages(ids, false, tx.orm);
            if (rows.some((row) => row.archivedAt)) {
                throw new BadRequestError(MODULE, "页面已归档");
            }

            const now = new Date();
            await ContentBaseDao.update(ids, { archivedAt: now }, MODULE, tx.orm);

            const locals = await ContentLocalDao.queryMany({ contentIds: ids }, MODULE, tx.orm);
            for (const local of locals) {
                await ContentLocalDao.update(
                    local.contentId,
                    local.locale as LangQueryDTO,
                    { status: "archived" },
                    MODULE,
                    tx.orm,
                );
            }

            for (const contentId of ids) {
                await ContentLocalSnapshotDao.delete(contentId, MODULE, undefined, tx.orm);
                await ContentBodySnapshotDao.delete(contentId, MODULE, undefined, tx.orm);
            }
        });
    }

    /** @description 批量取消归档，编辑稿回到草稿，需重新发布才会再次上线 */
    static async unarchive(contentIds: Array<IdQueryDTO>) {
        const ids = [...new Set(contentIds)];
        if (ids.length === 0) return;

        await db.transaction(async (tx) => {
            const rows = await this.queryPages(ids, false, tx.orm);
            if (rows.some((row) => !row.archivedAt)) {
                throw new BadRequestError(MODULE, "页面未归档");
            }

            await ContentBaseDao.update(ids, { archivedAt: null }, MODULE, tx.orm);

            const locals = await ContentLocalDao.queryMany({ contentIds: ids }, MODULE, tx.orm);
            for (const local of locals) {
                await ContentLocalDao.update(
                    local.contentId,
                    local.locale as LangQueryDTO,
                    { status: "draft" },
                    MODULE,
                    tx.orm,
                );
            }
        });
    }

    /** @description 批量将整篇页面收入回收站，不区分语言 */
    static async trash(contentIds: Array<IdQueryDTO>) {
        const ids = [...new Set(contentIds)];
        if (ids.length === 0) return;

        await db.transaction(async (tx) => {
            await this.queryPages(ids, false, tx.orm);
            await ContentBaseDao.update(ids, { deletedAt: new Date() }, MODULE, tx.orm);
        });
    }

    /** @description 批量从回收站恢复整篇页面，不区分语言 */
    static async restore(contentIds: Array<IdQueryDTO>) {
        const ids = [...new Set(contentIds)];
        if (ids.length === 0) return;

        await db.transaction(async (tx) => {
            await this.queryPages(ids, true, tx.orm);
            await ContentBaseDao.update(ids, { deletedAt: null }, MODULE, tx.orm);
        });
    }

    /** @description 批量彻底删除回收站中的整篇页面，不区分语言 */
    static async destroy(contentIds: Array<IdQueryDTO>) {
        const ids = [...new Set(contentIds)];
        if (ids.length === 0) return;

        await db.transaction(async (tx) => {
            await this.queryPages(ids, true, tx.orm);
            await PageDao.delete(ids, MODULE, tx.orm);
            await ContentBaseDao.delete(ids, MODULE, tx.orm);
        });
    }

    private static async queryPages(
        ids: Array<IdQueryDTO>,
        deleted: boolean,
        orm: Tx["orm"],
    ) {
        if (ids.length > 100) {
            throw new BadRequestError(MODULE, "一次最多处理 100 项");
        }
        const { rows } = await ContentBaseDao.queryMany(
            { ids, type: TYPE, deleted },
            [],
            { pageIndex: 0, pageSize: ids.length },
            MODULE,
            orm,
        );
        if (rows.length !== ids.length) {
            throw new NotFoundError(MODULE, deleted ? "回收站中不存在该页面" : "该页面不存在");
        }
        return rows;
    }
}
