import "server-only";
import { FieldInputTypes } from "@/prisma/contract";
import { db, type Tx } from "@/prisma/db";
import { mapPrismaError } from "@/lib/utils/server";
import {
    Module,
    IdQuery,
    Lang,
} from "@/type/globals.type";
import {
    ContentLocalSnapshotRow,
    contentLocalSnapshotFields,
} from "@/type/content.type";

type ContentLocalSnapshotInputFields = FieldInputTypes["public"]["ContentLocalSnapshot"];

export type ContentLocalSnapshotInput = Pick<
    ContentLocalSnapshotInputFields,
    | "contentId"
    | "locale"
    | "title"
    | "description"
    | "seoTitle"
    | "publishedAt"
    | "sourcePublishedAt"
>;

export type ContentLocalSnapshotQuery = {
    contentIds?: Array<IdQuery>,
    locales?: Array<Lang>,
    title?: string,
};

export class ContentLocalSnapshotDao {

    /** @description 创建本地化快照 */
    static async insert(
        input: ContentLocalSnapshotInput,
        module: Module,
        orm: Tx["orm"] = db.orm
    ) {
        try {
            await orm.public.ContentLocalSnapshot.create(input);
        } catch (e) {
            throw mapPrismaError(e, module)
        }
    }

    /** @description 写入或覆盖指定语言的本地化快照 */
    static async upsert(
        input: ContentLocalSnapshotInput,
        module: Module,
        orm: Tx["orm"] = db.orm
    ) {
        try {
            await orm.public.ContentLocalSnapshot.upsert({
                create: input,
                update: {
                    title: input.title,
                    description: input.description,
                    seoTitle: input.seoTitle,
                    publishedAt: input.publishedAt,
                    sourcePublishedAt: input.sourcePublishedAt,
                },
                conflictOn: {
                    contentId: input.contentId,
                    locale: input.locale,
                },
            });
        } catch (e) {
            throw mapPrismaError(e, module)
        }
    }

    /** @description 更新指定语言的本地化快照 */
    static async update(
        contentId: IdQuery,
        locale: Lang,
        input: Partial<Pick<
            ContentLocalSnapshotInput,
            "title" | "description" | "seoTitle" | "publishedAt" | "sourcePublishedAt"
        >>,
        module: Module,
        orm: Tx["orm"] = db.orm
    ) {
        try {
            await orm.public.ContentLocalSnapshot
                .where({ contentId, locale })
                .updateFirst(input);
        } catch (e) {
            throw mapPrismaError(e, module)
        }
    }

    /** @description 删除本地化快照；未传 locale 时删除该内容的全部语言 */
    static async delete(
        contentId: IdQuery,
        module: Module,
        locale?: Lang,
        orm: Tx["orm"] = db.orm
    ) {
        try {
            const query = locale
                ? orm.public.ContentLocalSnapshot.where({ contentId, locale })
                : orm.public.ContentLocalSnapshot.where({ contentId });
            await query.deleteAll();
        } catch (e) {
            throw mapPrismaError(e, module)
        }
    }

    /** @description 查询指定语言的本地化快照 */
    static async queryOne(
        contentId: IdQuery,
        locale: Lang,
        module: Module,
        orm: Tx["orm"] = db.orm
    ): Promise<ContentLocalSnapshotRow | null> {
        try {
            return await orm.public.ContentLocalSnapshot
                .where({ contentId, locale })
                .select(...contentLocalSnapshotFields)
                .first();
        } catch (e) {
            throw mapPrismaError(e, module)
        }
    }

    /** @description 按条件查询本地化快照 */
    static async queryMany(
        filter: ContentLocalSnapshotQuery,
        module: Module,
        orm: Tx["orm"] = db.orm
    ): Promise<ContentLocalSnapshotRow[]> {
        if (filter.contentIds && filter.contentIds.length === 0) return [];
        try {
            let query = orm.public.ContentLocalSnapshot;
            const hasFilter = Boolean(
                (filter.contentIds && filter.contentIds.length > 0)
                || (filter.locales && filter.locales.length > 0)
                || filter.title
            );
            if (hasFilter) {
                query = query.where((snapshot, { fns }) => {
                    const conditions = [];
                    if (filter.contentIds && filter.contentIds.length > 0) {
                        conditions.push(fns.in(snapshot.contentId, filter.contentIds));
                    }
                    if (filter.locales && filter.locales.length > 0) {
                        conditions.push(fns.in(snapshot.locale, filter.locales));
                    }
                    if (filter.title) {
                        conditions.push(fns.ilike(snapshot.title, `%${filter.title.trim()}%`));
                    }
                    return fns.and(...conditions);
                });
            }
            return await query
                .select(...contentLocalSnapshotFields)
                .all();
        } catch (e) {
            throw mapPrismaError(e, module)
        }
    }
}
