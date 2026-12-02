import "server-only";
import { CreateLongFormDTO } from "@/schema/content/long-form.schema";

export class ContentService {
    static async createContent(dto: CreateLongFormDTO) {
        console.log(dto);
    }
}