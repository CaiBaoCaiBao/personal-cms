import "server-only";
import { FieldInputTypes } from "@/prisma/contract";
import { db, Tx } from "@/prisma/db";
import { mapPrismaError } from "@/lib/server";
import { ContentType, PaginationQuery } from "@/type/globals.type";
import {
    ContentBaseListRow,
    contentBaseListFields,
    ContentBaseRow,
    contentBaseFields
} from "@/type/content.type";
import { orderByField } from "@prisma/orm-postgres/orm-client";

type ContentBaseFields = FieldInputTypes["public"]["ContentBase"];

export type ContentBaseInput = Pick<ContentBaseFields,
    "id" | "title" | "slug" | "type" | "archivedAt" | "publishedAt" | "status"
>;

type SortItem = {
    field: "publishedAt" | "createdAt" | "archivedAt";
    order?: "asc" | "desc";
};
export type ContentBaseQuery = {
    title?: string;
    type?: ContentType;
    status?: string;
    createdFrom?: string;
    createdTo?: string;
    publishedFrom?: string;
    publishedTo?: string;
    archivedFrom?: string;
    archivedTo?: string;
    sorts?: SortItem[];
};

export type ContentBaseQueryOne =
    | { id: string }
    | { slug: string };


export class ContentBaseDao {
    static async insert(data: ContentBaseInput, orm: Tx["orm"] = db.orm): Promise<string> {
        try {
            const contentBase = await orm.public.ContentBase.create(data);
            return contentBase.id;
        } catch (e) {
            throw mapPrismaError(e, "CONTENT");
        }
    };

    static async update(id: string, data: Partial<ContentBaseInput>, orm: Tx["orm"] = db.orm): Promise<void> {
        try {
            await orm.public.ContentBase
                .where({ id })
                .update(data);
        } catch (e) {
            throw mapPrismaError(e, "CONTENT");
        }
    };

    static async logicDelete(id: string, orm: Tx["orm"] = db.orm): Promise<ContentBaseRow | null> {
        try {
            return await orm.public.ContentBase
                .where({ id })
                .select(...contentBaseFields)
                .update({ deletedAt: new Date() });
        } catch (e) {
            throw mapPrismaError(e, "CONTENT");
        }
    };

    static async remove(id: string, orm: Tx["orm"] = db.orm): Promise<void> {
        try {
            await orm.public.ContentBase
                .where({ id })
                .delete();
        } catch (e) {
            throw mapPrismaError(e, "CONTENT");
        }
    };

    static async query(data: ContentBaseQuery, page: PaginationQuery): Promise<{
        list: ContentBaseListRow[];
        total: number;
    }> {
        const filtered = db.orm.public.ContentBase.where((base, { fns }) => {
            const conditions = [];
            if (data.title) {
                conditions.push(fns.ilike(base.title, `%${data.title}%`));
            }
            if (data.type) {
                conditions.push(fns.eq(base.type, data.type));
            }
            if (data.status) {
                conditions.push(fns.eq(base.status, data.status));
            }
            if (data.createdFrom) {
                conditions.push(fns.gte(base.createdAt, new Date(data.createdFrom)));
            }
            if (data.createdTo) {
                conditions.push(fns.lte(base.createdAt, new Date(data.createdTo)));
            }
            if (data.publishedFrom) {
                conditions.push(fns.gte(base.publishedAt, new Date(data.publishedFrom)));
            }
            if (data.publishedTo) {
                conditions.push(fns.lte(base.publishedAt, new Date(data.publishedTo)));
            }
            if (data.archivedFrom) {
                conditions.push(fns.gte(base.archivedAt, new Date(data.archivedFrom)));
            }
            if (data.archivedTo) {
                conditions.push(fns.lte(base.archivedAt, new Date(data.archivedTo)));
            }
            conditions.push(base.deletedAt.isNull());
            return conditions.length > 0 ? fns.and(...conditions)
                : base.id.isNotNull() && base.deletedAt.isNull();
        });
        let query = filtered
            .limit(page.pageSize)
            .offset(page.pageIndex * page.pageSize);
        if (data.sorts && data.sorts.length > 0) {
            const orderByRule = data.sorts.map((s) =>
                orderByField(
                    db.orm.public.ContentBase,
                    s.field,
                    s.order,
                    ["publishedAt", "createdAt", "archivedAt"],
                ),
            );
            query = query.orderBy(orderByRule);
        }
        try {
            const list = await query.select(...contentBaseListFields).all();
            const { total } = await filtered.aggregate((agg) => ({ total: agg.count() }));
            return { list, total };
        } catch (e) {
            throw mapPrismaError(e, "CONTENT");
        }
    }

    static async queryOne(data: ContentBaseQueryOne): Promise<ContentBaseRow | null> {
        try {
            const keyed = "id" in data
                ? db.orm.public.ContentBase.whereUnique({ id: data.id })
                : db.orm.public.ContentBase.whereUnique({ slug: data.slug });

            return await keyed
                .where((base) => base.deletedAt.isNull())
                .select(...contentBaseFields)
                .first();
        } catch (e) {
            throw mapPrismaError(e, "CONTENT");
        }
    }

    static async queryMany(ids: string[]): Promise<ContentBaseRow[]> {
        if (ids.length === 0) return [];
        try {
            return await db.orm.public.ContentBase
                .where((base, { fns }) =>
                    fns.and(
                        fns.in(base.id, ids),
                        base.deletedAt.isNull(),
                    ),
                )
                .select(...contentBaseFields)
                .all();
        } catch (e) {
            throw mapPrismaError(e, "CONTENT");
        }
    }
}