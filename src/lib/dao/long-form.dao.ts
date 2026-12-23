import "server-only";
import { FieldInputTypes } from "@/prisma/contract";
import { db, type Tx } from "@/prisma/db";
import { mapPrismaError } from "@/lib/utils/server";
import {
    Module,
    IdQuery,
} from "@/type/globals.type";
import {
    longFormFields,
    type LongFormRow,
} from "@/type/content.type";

type LongFormInputFields = FieldInputTypes["public"]["LongForm"];

export type LongFormInput = Pick<LongFormInputFields, "contentId" | "slug">;

export type LongFormQuery = {
    contentIds?: Array<IdQuery>,
    slug?: string,
};

export class LongFormDao {

    /** @description 创建长文扩展 */
    static async insert(
        input: LongFormInput,
        module: Module,
        orm: Tx["orm"] = db.orm
    ) {
        try {
            await orm.public.LongForm.create(input);
        } catch (e) {
            throw mapPrismaError(e, module)
        }
    }

    /** @description 更新长文 slug */
    static async update(
        contentId: IdQuery,
        input: Partial<Pick<LongFormInput, "slug">>,
        module: Module,
        orm: Tx["orm"] = db.orm
    ) {
        try {
            await orm.public.LongForm
                .where({ contentId })
                .updateFirst(input);
        } catch (e) {
            throw mapPrismaError(e, module)
        }
    }

    /** @description 批量删除长文扩展 */
    static async delete(
        ids: Array<IdQuery>,
        module: Module,
        orm: Tx["orm"] = db.orm
    ) {
        if (ids.length === 0) return;
        try {
            await orm.public.LongForm
                .where((longForm) => longForm.contentId.in(ids))
                .deleteAll();
        } catch (e) {
            throw mapPrismaError(e, module)
        }
    }

    /** @description 按内容 ID 查询长文扩展 */
    static async queryOne(
        contentId: IdQuery,
        module: Module,
        orm: Tx["orm"] = db.orm
    ): Promise<LongFormRow | null> {
        try {
            return await orm.public.LongForm
                .where({ contentId })
                .select(...longFormFields)
                .first();
        } catch (e) {
            throw mapPrismaError(e, module)
        }
    }

    /** @description 按 slug 查询长文扩展 */
    static async queryBySlug(
        slug: string,
        module: Module,
        orm: Tx["orm"] = db.orm
    ): Promise<LongFormRow | null> {
        try {
            return await orm.public.LongForm
                .where({ slug })
                .select(...longFormFields)
                .first();
        } catch (e) {
            throw mapPrismaError(e, module)
        }
    }

    /** @description 按条件查询长文扩展 */
    static async queryMany(
        filter: LongFormQuery,
        module: Module,
        orm: Tx["orm"] = db.orm
    ): Promise<LongFormRow[]> {
        if (filter.contentIds && filter.contentIds.length === 0) return [];
        try {
            let query = orm.public.LongForm;
            const hasFilter = Boolean(
                (filter.contentIds && filter.contentIds.length > 0)
                || filter.slug
            );
            if (hasFilter) {
                query = query.where((longForm, { fns }) => {
                    const conditions = [];
                    if (filter.contentIds && filter.contentIds.length > 0) {
                        conditions.push(fns.in(longForm.contentId, filter.contentIds));
                    }
                    if (filter.slug) {
                        conditions.push(fns.eq(longForm.slug, filter.slug));
                    }
                    return fns.and(...conditions);
                });
            }
            return await query
                .select(...longFormFields)
                .all();
        } catch (e) {
            throw mapPrismaError(e, module)
        }
    }
}
