import "server-only";
import { FieldInputTypes } from "@/prisma/contract";
import { db, type Tx } from "@/prisma/db";
import { mapPrismaError } from "@/lib/utils/server";
import {
    Module,
    IdQuery,
} from "@/type/globals.type";
import {
    pageFields,
    type PageRow,
} from "@/type/content.type";

type PageInputFields = FieldInputTypes["public"]["Page"];

export type PageInput = Pick<PageInputFields, "contentId" | "path">;

export type PageQuery = {
    contentIds?: Array<IdQuery>,
    path?: string,
};

export class PageDao {

    /** @description 创建页面扩展 */
    static async insert(
        input: PageInput,
        module: Module,
        orm: Tx["orm"] = db.orm
    ) {
        try {
            await orm.public.Page.create(input);
        } catch (e) {
            throw mapPrismaError(e, module)
        }
    }

    /** @description 更新页面路径 */
    static async update(
        contentId: IdQuery,
        input: Partial<Pick<PageInput, "path">>,
        module: Module,
        orm: Tx["orm"] = db.orm
    ) {
        try {
            await orm.public.Page
                .where({ contentId })
                .updateFirst(input);
        } catch (e) {
            throw mapPrismaError(e, module)
        }
    }

    /** @description 批量删除页面扩展 */
    static async delete(
        ids: Array<IdQuery>,
        module: Module,
        orm: Tx["orm"] = db.orm
    ) {
        if (ids.length === 0) return;
        try {
            await orm.public.Page
                .where((page) => page.contentId.in(ids))
                .deleteAll();
        } catch (e) {
            throw mapPrismaError(e, module)
        }
    }

    /** @description 按内容 ID 查询页面扩展 */
    static async queryOne(
        contentId: IdQuery,
        module: Module,
        orm: Tx["orm"] = db.orm
    ): Promise<PageRow | null> {
        try {
            return await orm.public.Page
                .where({ contentId })
                .select(...pageFields)
                .first();
        } catch (e) {
            throw mapPrismaError(e, module)
        }
    }

    /** @description 按路径查询页面扩展 */
    static async queryByPath(
        path: string,
        module: Module,
        orm: Tx["orm"] = db.orm
    ): Promise<PageRow | null> {
        try {
            return await orm.public.Page
                .where({ path })
                .select(...pageFields)
                .first();
        } catch (e) {
            throw mapPrismaError(e, module)
        }
    }

    /** @description 按条件查询页面扩展 */
    static async queryMany(
        filter: PageQuery,
        module: Module,
        orm: Tx["orm"] = db.orm
    ): Promise<PageRow[]> {
        if (filter.contentIds && filter.contentIds.length === 0) return [];
        try {
            let query = orm.public.Page;
            const hasFilter = Boolean(
                (filter.contentIds && filter.contentIds.length > 0)
                || filter.path
            );
            if (hasFilter) {
                query = query.where((page, { fns }) => {
                    const conditions = [];
                    if (filter.contentIds && filter.contentIds.length > 0) {
                        conditions.push(fns.in(page.contentId, filter.contentIds));
                    }
                    if (filter.path) {
                        conditions.push(fns.eq(page.path, filter.path));
                    }
                    return fns.and(...conditions);
                });
            }
            return await query
                .select(...pageFields)
                .all();
        } catch (e) {
            throw mapPrismaError(e, module)
        }
    }
}
