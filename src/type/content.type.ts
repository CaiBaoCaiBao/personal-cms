import { FieldOutputTypes } from "@/prisma/contract";
import { Row, type ContentStatus, type ContentType } from "./globals.type";
import { columns } from "@/lib/utils";

// ===========================================================================
// ========================= ContentBase =====================================
// ===========================================================================
type ContentBaseOutput = FieldOutputTypes["public"]["ContentBase"];
const contentBaseColumns = columns<ContentBaseOutput>();
export const contentBaseListFields = contentBaseColumns(
    "id", "title", "type", "status", "publishedAt", "updatedAt", "archivedAt", "deletedAt"
);
export const contentBaseFields = contentBaseColumns(
    "id", "title", "type", "status", "publishedAt", "updatedAt", "archivedAt", "createdAt", "deletedAt",
);
export type ContentBaseListRow = Row<ContentBaseOutput, typeof contentBaseListFields>;
export type ContentBaseRow = Row<ContentBaseOutput, typeof contentBaseFields>;

// ===========================================================================
// ========================= ContentLocal ====================================
// ===========================================================================
type ContentLocalOutput = FieldOutputTypes["public"]["ContentLocal"];
const contentLocalColumns = columns<ContentLocalOutput>();
export const contentLocalFields = contentLocalColumns(
    "contentId", "locale", "title", "description", "seoTitle",
);
export type ContentLocalRow = Row<ContentLocalOutput, typeof contentLocalFields>;

// ===========================================================================
// ========================= ContentBody =====================================
// ===========================================================================
type ContentBodyOutput = FieldOutputTypes["public"]["ContentBody"];
const contentBodyColumns = columns<ContentBodyOutput>();
export const contentBodyFields = contentBodyColumns(
    "contentId", "locale", "htmlBody", "jsonBody",
);
export type ContentBodyRow = Row<ContentBodyOutput, typeof contentBodyFields>;

// ===========================================================================
// ========================= Page ============================================
// ===========================================================================
type PageOutput = FieldOutputTypes["public"]["Page"];
const pageColumns = columns<PageOutput>();
export const pageFields = pageColumns("contentId", "path");
export type PageRow = Row<PageOutput, typeof pageFields>;

// ===========================================================================
// ========================= LongForm ========================================
// ===========================================================================
type LongFormOutput = FieldOutputTypes["public"]["LongForm"];
const longFormColumns = columns<LongFormOutput>();
export const longFormFields = longFormColumns("contentId", "slug");
export type LongFormRow = Row<LongFormOutput, typeof longFormFields>;
