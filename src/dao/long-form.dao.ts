import "server-only";
import { FieldInputTypes } from "@/prisma/contract";
import { db, Tx } from "@/prisma/db";
import { mapPrismaError } from "@/lib/server";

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

    static async update(data: LongFormInput, orm: Tx["orm"] = db.orm): Promise<void> {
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

    static async queryOne(contentId: string){
        try {
            return await db.orm.public.LongForm
                .whereUnique({ contentId })
                .first();
        } catch (e) {
            throw mapPrismaError(e, "CONTENT");
        }
    };
}