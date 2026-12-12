import "server-only";

import { QueryContentBaseDTO } from "@/schema/content/content-base.schema";
import {
    PaginationDTO
} from "@/schema/globals.schema";
import {
    ContentBaseDao,
} from "@/dao";
import {
    ContentRecycleListVO
} from "@/type/content.type";

export class ContentService {

    static async lists(
        dto: QueryContentBaseDTO,
        page: PaginationDTO
    ): Promise<{
        list: ContentRecycleListVO[];
        total: number;
    }> {
        const { list, total } = await ContentBaseDao.query(dto, page);
        if (list.length === 0) {
            return { list: [], total };
        }
        return { list, total };
    }
}