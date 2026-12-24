import { FieldOutputTypes } from "@/prisma/contract";
import { Row, type ContentStatus, type ContentType } from "./globals.type";
import { columns } from "@/lib/utils";

// ===========================================================================
// ========================= ContentBase =====================================
// ===========================================================================
type ContentBaseOutput = FieldOutputTypes["public"]["ContentBase"];
const contentBaseColumns = columns<ContentBaseOutput>();
export const contentBaseListFields = contentBaseColumns(
    "id", "type", "publishedAt", "updatedAt", "archivedAt", "deletedAt"
);
export const contentBaseFields = contentBaseColumns(
    "id", "type", "publishedAt", "updatedAt", "archivedAt", "createdAt", "deletedAt",
);
export type ContentBaseListRow = Row<ContentBaseOutput, typeof contentBaseListFields>;
export type ContentBaseRow = Row<ContentBaseOutput, typeof contentBaseFields>;

// ===========================================================================
// ========================= ContentLocal ====================================
// ===========================================================================
type ContentLocalOutput = FieldOutputTypes["public"]["ContentLocal"];
const contentLocalColumns = columns<ContentLocalOutput>();
export const contentLocalFields = contentLocalColumns(
    "contentId", "locale", "status", "title", "description", "seoTitle", "sourcePublishedAt",
);
export type ContentLocalRow = Row<ContentLocalOutput, typeof contentLocalFields>;

// ===========================================================================
// ========================= ContentLocalSnapshot ============================
// ===========================================================================
type ContentLocalSnapshotOutput = FieldOutputTypes["public"]["ContentLocalSnapshot"];
const contentLocalSnapshotColumns = columns<ContentLocalSnapshotOutput>();
export const contentLocalSnapshotFields = contentLocalSnapshotColumns(
    "contentId", "locale", "title", "description", "seoTitle",
    "publishedAt", "sourcePublishedAt",
);
export type ContentLocalSnapshotRow = Row<
    ContentLocalSnapshotOutput,
    typeof contentLocalSnapshotFields
>;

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
// ========================= ContentBodySnapshot =============================
// ===========================================================================
type ContentBodySnapshotOutput = FieldOutputTypes["public"]["ContentBodySnapshot"];
const contentBodySnapshotColumns = columns<ContentBodySnapshotOutput>();
export const contentBodySnapshotFields = contentBodySnapshotColumns(
    "contentId", "locale", "htmlBody", "jsonBody", "publishedAt",
);
export type ContentBodySnapshotRow = Row<
    ContentBodySnapshotOutput,
    typeof contentBodySnapshotFields
>;

// ===========================================================================
// ========================= Page ============================================
// ===========================================================================
type PageOutput = FieldOutputTypes["public"]["Page"];
const pageColumns = columns<PageOutput>();
export const pageFields = pageColumns("contentId", "path");
export type PageRow = Row<PageOutput, typeof pageFields>;

export type PageDetailVO = {
    id: string;
    type: string;
    path: string;
    locale: string;
    status: string;
    title: string;
    description: string | null;
    seoTitle: string | null;
    sourcePublishedAt: Date | null;
    htmlBody: string;
    jsonBody: ContentBodyRow["jsonBody"];
    publishedAt: Date | null;
    archivedAt: Date | null;
    deletedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
    snapshotPublishedAt: Date | null;
    hasUnpublishedChanges: boolean;
};

export type PagePublishedVO = {
    id: string;
    path: string;
    locale: string;
    title: string;
    description: string | null;
    seoTitle: string | null;
    htmlBody: string;
    jsonBody: ContentBodySnapshotRow["jsonBody"];
    publishedAt: Date;
};

export type PageListItemVO = {
    id: string;
    path: string;
    locale: string;
    status: string | null;
    title: string | null;
    publishedAt: Date | null;
    snapshotPublishedAt: Date | null;
    archivedAt: Date | null;
    deletedAt: Date | null;
    updatedAt: Date;
    hasSnapshot: boolean;
};

export type PagePublishedListItemVO = {
    id: string;
    path: string;
    locale: string;
    title: string;
    description: string | null;
    seoTitle: string | null;
    publishedAt: Date;
};

export type PageListResult<T> = {
    list: T[];
    total: number;
};

// ===========================================================================
// ========================= LongForm ========================================
// ===========================================================================
type LongFormOutput = FieldOutputTypes["public"]["LongForm"];
const longFormColumns = columns<LongFormOutput>();
export const longFormFields = longFormColumns("contentId", "slug");
export type LongFormRow = Row<LongFormOutput, typeof longFormFields>;
