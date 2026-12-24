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
    ContentLocalRow,
    contentLocalFields,
} from "@/type/content.type";

type ContentLocalInputFields = FieldInputTypes["public"]["ContentLocal"];

export type ContentLocalInput = Pick<
    ContentLocalInputFields,
    "contentId" | "locale" | "status" | "title" | "description" | "seoTitle" | "sourcePublishedAt"
>;

export type ContentLocalQuery = {
    contentIds?: Array<IdQuery>,
    locales?: Array<Lang>,
    status?: string,
    title?: string,
};

export class ContentLocalDao {

    /** @description 创建内容译文 */
    static async insert(
        input: ContentLocalInput,
        module: Module,
        orm: Tx["orm"] = db.orm
    ) {
        try {
            await orm.public.ContentLocal.create(input);
        } catch (e) {
            throw mapPrismaError(e, module)
        }
    }

    /** @description 更新指定语言的译文 */
    static async update(
        contentId: IdQuery,
        locale: Lang,
        input: Partial<ContentLocalInput>,
        module: Module,
        orm: Tx["orm"] = db.orm
    ) {
        try {
            await orm.public.ContentLocal
                .where({ contentId, locale })
                .updateFirst(input);
        } catch (e) {
            throw mapPrismaError(e, module)
        }
    }

    /** @description 删除译文；未传 locale 时删除该内容的全部语言 */
    static async delete(
        contentId: IdQuery,
        module: Module,
        locale?: Lang,
        orm: Tx["orm"] = db.orm
    ) {
        try {
            const query = locale
                ? orm.public.ContentLocal.where({ contentId, locale })
                : orm.public.ContentLocal.where({ contentId });
            await query.deleteAll();
        } catch (e) {
            throw mapPrismaError(e, module)
        }
    }

    /** @description 查询指定语言的译文 */
    static async queryOne(
        contentId: IdQuery,
        locale: Lang,
        module: Module,
        orm: Tx["orm"] = db.orm
    ): Promise<ContentLocalRow | null> {
        try {
            return await orm.public.ContentLocal
                .where({ contentId, locale })
                .select(...contentLocalFields)
                .first();
        } catch (e) {
            throw mapPrismaError(e, module)
        }
    }

    /** @description 按条件查询译文 */
    static async queryMany(
        filter: ContentLocalQuery,
        module: Module,
        orm: Tx["orm"] = db.orm
    ): Promise<ContentLocalRow[]> {
        if (filter.contentIds && filter.contentIds.length === 0) return [];
        try {
            let query = orm.public.ContentLocal;
            const hasFilter = Boolean(
                (filter.contentIds && filter.contentIds.length > 0)
                || (filter.locales && filter.locales.length > 0)
                || filter.status
                || filter.title
            );
            if (hasFilter) {
                query = query.where((local, { fns }) => {
                    const conditions = [];
                    if (filter.contentIds && filter.contentIds.length > 0) {
                        conditions.push(fns.in(local.contentId, filter.contentIds));
                    }
                    if (filter.locales && filter.locales.length > 0) {
                        conditions.push(fns.in(local.locale, filter.locales));
                    }
                    if (filter.status) {
                        conditions.push(fns.eq(local.status, filter.status));
                    }
                    if (filter.title) {
                        conditions.push(fns.ilike(local.title, `%${filter.title.trim()}%`));
                    }
                    return fns.and(...conditions);
                });
            }
            return await query
                .select(...contentLocalFields)
                .all();
        } catch (e) {
            throw mapPrismaError(e, module)
        }
    }
}
