import "server-only";
import { FieldInputTypes } from "@/prisma/contract";
import { db, type Tx } from "@/prisma/db";
import { mapPrismaError } from "@/lib/utils/server";
import {
    Module,
    IdQuery,
    PaginationQuery
} from "@/type/globals.type";
import {
    ContentBaseListRow,
    contentBaseFields,
    ContentBaseRow,
    contentBaseListFields
} from "@/type/content.type";
import { orderByField } from "@prisma/orm-family-sql/orm-client";

type ContentBaseInputFields = FieldInputTypes["public"]["ContentBase"];

export type ContentBaseInput = Pick<
    ContentBaseInputFields,
    "archivedAt" | "deletedAt" | "publishedAt" | "type"
>;

export type ContentBaseQuery = {
    ids: Array<IdQuery>,
    type?: string,
    updatedFrom?: string,
    updatedTo?: string,
    publishedFrom?: string,
    publishedTo?: string,
    archivedFrom?: string;
    archivedTo?: string;
    archived?: boolean;
    deletedFrom?: string;
    deletedTo?: string;
    deleted?: boolean;
};

const orderField = ["createdAt", "updatedAt", "deletedAt", "publishedAt", "archivedAt"] as const;

export type ContentBaseOrder = {
    field: typeof orderField[number],
    direction: "asc" | "desc",
}

export class ContentBaseDao {

    /** @description 创建内容基类 */
    static async insert(
        input: ContentBaseInput,
        module: Module,
        orm: Tx["orm"] = db.orm
    ): Promise<string> {
        try {
            const row = await orm.public.ContentBase.create(input);
            return row.id;
        } catch (e) {
            throw mapPrismaError(e, module)
        }
    }

    /** @description 批量更新 */
    static async update(
        ids: Array<IdQuery>,
        input: Partial<ContentBaseInput>,
        module: Module,
        orm: Tx["orm"] = db.orm
    ) {
        if (ids.length === 0) return;
        try {
            await orm.public.ContentBase
                .where((base) => base.id.in(ids))
                .updateAll(input);
        } catch (e) {
            throw mapPrismaError(e, module)
        }
    }

    /** @description 批量删除 */
    static async delete(
        ids: Array<IdQuery>,
        module: Module,
        orm: Tx["orm"] = db.orm
    ) {
        if (ids.length === 0) return;
        try {
            await orm.public.ContentBase
                .where((base) => base.id.in(ids))
                .deleteAll();
        } catch (e) {
            throw mapPrismaError(e, module)
        }
    }

    /** @description 查询基内容列表 */
    static async queryMany(
        filter: ContentBaseQuery,
        order: Array<ContentBaseOrder>,
        page: PaginationQuery,
        module: Module,
        orm: Tx["orm"] = db.orm
    ): Promise<{
        rows: ContentBaseListRow[],
        total: number,
    }> {
        const filtered = this.buildFilter(filter, orm);
        let query = filtered;
        if (order.length > 0) {
            const ordered = order.map((o) => orderByField(
                orm.public.ContentBase,
                o.field,
                o.direction,
                orderField
            ));
            query = query.orderBy(ordered);
        }
        try {
            const rows = await query
                .select(...contentBaseListFields)
                .limit(page.pageSize)
                .offset(page.pageIndex * page.pageSize)
                .all();
            const { total } = await filtered
                .aggregate((agg) => ({ total: agg.count() }));

            return { rows, total }
        } catch (e) {
            throw mapPrismaError(e, module)
        }
    }

    /** @description 获取基内容项 */
    static async queryOne(
        id: string,
        module: Module,
        orm: Tx["orm"] = db.orm,
        includeDeleted = false,
    ): Promise<ContentBaseRow | null> {
        try {
            let query = orm.public.ContentBase.where({ id });
            if (!includeDeleted) {
                query = query.where((base) => base.deletedAt.isNull());
            }
            return await query
                .select(...contentBaseFields)
                .first();
        } catch (e) {
            throw mapPrismaError(e, module)
        }
    }

    private static buildFilter(filter: ContentBaseQuery, orm: Tx["orm"] = db.orm) {
        return orm.public.ContentBase.where((base, { fns }) => {
            const conditions = [];
            if (filter.ids && filter.ids.length > 0) {
                conditions.push(fns.in(base.id, filter.ids));
            }
            if (filter.type) {
                conditions.push(fns.eq(base.type, filter.type));
            }
            if (filter.updatedFrom) {
                conditions.push(fns.gte(base.updatedAt, new Date(filter.updatedFrom)));
            }
            if (filter.updatedTo) {
                conditions.push(fns.lte(base.updatedAt, new Date(filter.updatedTo)));
            }
            if (filter.publishedFrom) {
                conditions.push(fns.gte(base.publishedAt, new Date(filter.publishedFrom)));
            }
            if (filter.publishedTo) {
                conditions.push(fns.lte(base.publishedAt, new Date(filter.publishedTo)));
            }
            if (filter.archived === true) {
                conditions.push(base.archivedAt.isNotNull());
            } else if (filter.archived === false) {
                conditions.push(base.archivedAt.isNull());
            }
            if (filter.archivedFrom) {
                conditions.push(fns.gte(base.archivedAt, new Date(filter.archivedFrom)));
            }
            if (filter.archivedTo) {
                conditions.push(fns.lte(base.archivedAt, new Date(filter.archivedTo)));
            }
            if (filter.deleted) {
                conditions.push(base.deletedAt.isNotNull());
                if (filter.deletedFrom) {
                    conditions.push(base.deletedAt.gte(new Date(filter.deletedFrom)));
                }
                if (filter.deletedTo) {
                    conditions.push(base.deletedAt.lte(new Date(filter.deletedTo)));
                }
            } else {
                conditions.push(base.deletedAt.isNull());
            }

            return fns.and(...conditions);
        });
    }
}
