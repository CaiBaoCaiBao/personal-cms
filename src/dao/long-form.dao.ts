import "server-only";
import { FieldInputTypes } from "@/prisma/contract";
import { db, Tx } from "@/prisma/db";
import { mapPrismaError } from "@/lib/server";
import { longFormFields, LongFormRow } from "@/type/content.type";

type LongFormFields = FieldInputTypes["public"]["LongForm"];
export type LongFormInput = Pick<
    LongFormFields, "contentId" | "excerpt">

export class LongFormDao {

    static async insert(data: LongFormInput, orm: Tx["orm"] = db.orm): Promise<void> {
        try {
            await orm.public.LongForm.create(data);
        } catch (e) {
            throw mapPrismaError(e, "CONTENT");
        }
    };

    static async update(data: Partial<LongFormInput>, orm: Tx["orm"] = db.orm): Promise<void> {
        const { contentId, ...rest } = data;
        try {
            await orm.public.LongForm.where({ contentId }).update(rest);
        } catch (e) {
            throw mapPrismaError(e, "CONTENT");
        }
    };

    static async delete(contentId: string, orm: Tx["orm"] = db.orm): Promise<void> {
        try {
            await orm.public.LongForm.where({ contentId }).delete();
        } catch (e) {
            throw mapPrismaError(e, "CONTENT");
        }
    };

    static async query(ids: string[]): Promise<LongFormRow[]> {
        if (ids.length === 0) return [];

        try {
            return await db.orm.public.LongForm
                .where((longForm, { fns }) => fns.in(longForm.contentId, ids))
                .select(...longFormFields)
                .all();
        } catch (e) {
            throw mapPrismaError(e, "CONTENT");
        }
    }

    static async queryOne(contentId: string): Promise<LongFormRow | null> {
        try {
            return await db.orm.public.LongForm
                .whereUnique({ contentId })
                .select(...longFormFields)
                .first();
        } catch (e) {
            throw mapPrismaError(e, "CONTENT");
        }
    };
}