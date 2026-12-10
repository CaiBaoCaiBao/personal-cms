import "server-only";
import { FieldInputTypes } from "@/prisma/contract";
import { db, Tx } from "@/prisma/db";
import { mapPrismaError } from "@/lib/server";
import { ContentBodyRow, contentBodyFields } from "@/type/content.type";

type ContentBodyFields = FieldInputTypes["public"]["ContentBody"];
export type ContentBodyInput = Pick<
    ContentBodyFields, "contentId" | "htmlBody" | "jsonBody"
>;

export class ContentBodyDao {
    static async insert(data: ContentBodyInput, orm: Tx["orm"] = db.orm): Promise<void> {
        try {
            await orm.public.ContentBody.create(data);
        } catch (e) {
            throw mapPrismaError(e, "CONTENT");
        }
    };

    static async update(data: Partial<ContentBodyInput>, orm: Tx["orm"] = db.orm): Promise<void> {
        const { contentId, ...rest } = data;
        try {
            await orm.public.ContentBody.where({ contentId }).update(rest);
        } catch (e) {
            ;
            throw mapPrismaError(e, "CONTENT");
        }
    };

    static async delete(contentId: string, orm: Tx["orm"] = db.orm): Promise<void> {
        try {
            await orm.public.ContentBody.where({ contentId }).delete();
        } catch (e) {
            throw mapPrismaError(e, "CONTENT");
        }
    };

    static async query(ids: string[]): Promise<ContentBodyRow[]> {
        if (ids.length === 0) return [];
        try {
            return await db.orm.public.ContentBody
                .where((body, { fns }) => fns.in(body.contentId, ids))
                .select(...contentBodyFields)
                .all();
        } catch (e) {
            throw mapPrismaError(e, "CONTENT");
        }
    }

    static async queryOne(contentId: string): Promise<ContentBodyRow | null> {
        try {
            return await db.orm.public.ContentBody
                .whereUnique({ contentId })
                .select(...contentBodyFields)
                .first();
        } catch (e) {
            throw mapPrismaError(e, "CONTENT");
        }
    }
}