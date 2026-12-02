import { columns } from "@/lib";
import { FieldOutputTypes } from "@/prisma/contract";
import { Row } from "./globals.type";

// ===========================================================================
// ========================= ContentBase =====================================
// ===========================================================================
type ContentBaseOutput = FieldOutputTypes["public"]["ContentBase"];
const contentBaseColumns = columns<ContentBaseOutput>();
export const contentBaseListFields = contentBaseColumns(
    "id", "title", "slug", "type", "status"
);
export const contentBaseFields = contentBaseColumns(
    "id", "title", "slug", "type", "status", "publishedAt", "updatedAt"
);
export type ContentBaseListRow = Row<ContentBaseOutput, typeof contentBaseListFields>;
export type ContentBaseRow = Row<ContentBaseOutput, typeof contentBaseFields>;

// ===========================================================================
// ========================= ContentBody =====================================
// ===========================================================================
type ContentBodyOutput = FieldOutputTypes["public"]["ContentBody"];
const contentBodyColumns = columns<ContentBodyOutput>();
export const contentBodyFields = contentBodyColumns(
    "contentId", "htmlBody", "jsonBody"
);
export type ContentBodyRow = Row<ContentBodyOutput, typeof contentBodyFields>;