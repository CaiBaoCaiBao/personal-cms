import { columns } from "@/lib";
import { FieldOutputTypes } from "@/prisma/contract";
import { Row } from "./globals.type";
import { JSONContent } from "@tiptap/core";

// ===========================================================================
// ========================= ContentBase =====================================
// ===========================================================================
type ContentBaseOutput = FieldOutputTypes["public"]["ContentBase"];
const contentBaseColumns = columns<ContentBaseOutput>();
export const contentBaseListFields = contentBaseColumns(
    "id", "title", "slug", "type", "status", "publishedAt", "updatedAt", "archivedAt"
);
export const contentBaseFields = contentBaseColumns(
    "id", "title", "slug", "type", "status", "publishedAt", "updatedAt", "archivedAt"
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

// ===========================================================================
// ========================= LongForm =====================================
// ===========================================================================
type LongFormOutput = FieldOutputTypes["public"]["LongForm"];
const longFormColumns = columns<LongFormOutput>();
export const longFormFields = longFormColumns(
    "contentId", "excerpt"
);
export type LongFormRow = Row<LongFormOutput, typeof longFormFields>;

export type LongFormListVO = ContentBaseListRow &{
    excerpt: string;
};
export type LongFormEditVO = ContentBaseRow & {
    excerpt: string;
    body: JSONContent;
};
export type LongFormViewVO = ContentBaseRow & {
    excerpt: string;
    body: string;
};

export type ContentRecycleListVO = ContentBaseListRow;
