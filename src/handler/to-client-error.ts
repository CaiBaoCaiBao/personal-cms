import { AppError } from "@/lib";
import { ClientError } from "./result";

export function toClientError(error: AppError): ClientError {
    return {
        message: error.message,
        code: error.code,
        status: error.status,
        module: error.module,
        except: error.except,
        details: error.details,
        errorId: error.errorId,
        timestamp: error.timestamp,
    };
}
