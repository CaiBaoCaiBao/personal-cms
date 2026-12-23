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
    ContentBodyRow,
    contentBodyFields,
} from "@/type/content.type";

type ContentBodyInputFields = FieldInputTypes["public"]["ContentBody"];

export type ContentBodyInput = Pick<
    ContentBodyInputFields,
    "contentId" | "locale" | "htmlBody" | "jsonBody"
>;

export type ContentBodyQuery = {
    contentIds?: Array<IdQuery>,
    locales?: Array<Lang>,
};

export class ContentBodyDao {

    /** @description 创建指定语言的正文 */
    static async insert(
        input: ContentBodyInput,
        module: Module,
        orm: Tx["orm"] = db.orm
    ) {
        try {
            await orm.public.ContentBody.create(input);
        } catch (e) {
            throw mapPrismaError(e, module)
        }
    }

    /** @description 更新指定语言的正文 */
    static async update(
        contentId: IdQuery,
        locale: Lang,
        input: Partial<Pick<ContentBodyInput, "htmlBody" | "jsonBody">>,
        module: Module,
        orm: Tx["orm"] = db.orm
    ) {
        try {
            await orm.public.ContentBody
                .where({ contentId, locale })
                .updateFirst(input);
        } catch (e) {
            throw mapPrismaError(e, module)
        }
    }

    /** @description 删除正文；未传 locale 时删除该内容的全部语言 */
    static async delete(
        contentId: IdQuery,
        module: Module,
        locale?: Lang,
        orm: Tx["orm"] = db.orm
    ) {
        try {
            const query = locale
                ? orm.public.ContentBody.where({ contentId, locale })
                : orm.public.ContentBody.where({ contentId });
            await query.deleteAll();
        } catch (e) {
            throw mapPrismaError(e, module)
        }
    }

    /** @description 查询指定语言的正文 */
    static async queryOne(
        contentId: IdQuery,
        locale: Lang,
        module: Module,
        orm: Tx["orm"] = db.orm
    ): Promise<ContentBodyRow | null> {
        try {
            return await orm.public.ContentBody
                .where({ contentId, locale })
                .select(...contentBodyFields)
                .first();
        } catch (e) {
            throw mapPrismaError(e, module)
        }
    }

    /** @description 按条件查询正文 */
    static async queryMany(
        filter: ContentBodyQuery,
        module: Module,
        orm: Tx["orm"] = db.orm
    ): Promise<ContentBodyRow[]> {
        if (filter.contentIds && filter.contentIds.length === 0) return [];
        try {
            let query = orm.public.ContentBody;
            const hasFilter = Boolean(
                (filter.contentIds && filter.contentIds.length > 0)
                || (filter.locales && filter.locales.length > 0)
            );
            if (hasFilter) {
                query = query.where((body, { fns }) => {
                    const conditions = [];
                    if (filter.contentIds && filter.contentIds.length > 0) {
                        conditions.push(fns.in(body.contentId, filter.contentIds));
                    }
                    if (filter.locales && filter.locales.length > 0) {
                        conditions.push(fns.in(body.locale, filter.locales));
                    }
                    return fns.and(...conditions);
                });
            }
            return await query
                .select(...contentBodyFields)
                .all();
        } catch (e) {
            throw mapPrismaError(e, module)
        }
    }
}
