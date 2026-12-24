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
    ContentBodySnapshotRow,
    contentBodySnapshotFields,
} from "@/type/content.type";

type ContentBodySnapshotInputFields = FieldInputTypes["public"]["ContentBodySnapshot"];

export type ContentBodySnapshotInput = Pick<
    ContentBodySnapshotInputFields,
    "contentId" | "locale" | "htmlBody" | "jsonBody" | "publishedAt"
>;

export type ContentBodySnapshotQuery = {
    contentIds?: Array<IdQuery>,
    locales?: Array<Lang>,
};

export class ContentBodySnapshotDao {

    /** @description 创建正文快照 */
    static async insert(
        input: ContentBodySnapshotInput,
        module: Module,
        orm: Tx["orm"] = db.orm
    ) {
        try {
            await orm.public.ContentBodySnapshot.create(input);
        } catch (e) {
            throw mapPrismaError(e, module)
        }
    }

    /** @description 写入或覆盖指定语言的正文快照 */
    static async upsert(
        input: ContentBodySnapshotInput,
        module: Module,
        orm: Tx["orm"] = db.orm
    ) {
        try {
            await orm.public.ContentBodySnapshot.upsert({
                create: input,
                update: {
                    htmlBody: input.htmlBody,
                    jsonBody: input.jsonBody,
                    publishedAt: input.publishedAt,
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

    /** @description 更新指定语言的正文快照 */
    static async update(
        contentId: IdQuery,
        locale: Lang,
        input: Partial<Pick<ContentBodySnapshotInput, "htmlBody" | "jsonBody" | "publishedAt">>,
        module: Module,
        orm: Tx["orm"] = db.orm
    ) {
        try {
            await orm.public.ContentBodySnapshot
                .where({ contentId, locale })
                .updateFirst(input);
        } catch (e) {
            throw mapPrismaError(e, module)
        }
    }

    /** @description 删除正文快照；未传 locale 时删除该内容的全部语言 */
    static async delete(
        contentId: IdQuery,
        module: Module,
        locale?: Lang,
        orm: Tx["orm"] = db.orm
    ) {
        try {
            const query = locale
                ? orm.public.ContentBodySnapshot.where({ contentId, locale })
                : orm.public.ContentBodySnapshot.where({ contentId });
            await query.deleteAll();
        } catch (e) {
            throw mapPrismaError(e, module)
        }
    }

    /** @description 查询指定语言的正文快照 */
    static async queryOne(
        contentId: IdQuery,
        locale: Lang,
        module: Module,
        orm: Tx["orm"] = db.orm
    ): Promise<ContentBodySnapshotRow | null> {
        try {
            return await orm.public.ContentBodySnapshot
                .where({ contentId, locale })
                .select(...contentBodySnapshotFields)
                .first();
        } catch (e) {
            throw mapPrismaError(e, module)
        }
    }

    /** @description 按条件查询正文快照 */
    static async queryMany(
        filter: ContentBodySnapshotQuery,
        module: Module,
        orm: Tx["orm"] = db.orm
    ): Promise<ContentBodySnapshotRow[]> {
        if (filter.contentIds && filter.contentIds.length === 0) return [];
        try {
            let query = orm.public.ContentBodySnapshot;
            const hasFilter = Boolean(
                (filter.contentIds && filter.contentIds.length > 0)
                || (filter.locales && filter.locales.length > 0)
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
                    return fns.and(...conditions);
                });
            }
            return await query
                .select(...contentBodySnapshotFields)
                .all();
        } catch (e) {
            throw mapPrismaError(e, module)
        }
    }
}
