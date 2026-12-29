import "server-only";
import { runHandler, type HandlerConfig } from "./server";
import type { Result } from "./result";

/** @description 处理服务端 action 的助手函数 */
export function actionHandler<Input, Output, Form>(
    config: HandlerConfig<Input, Output, Form>,
) {
    return (input: Form): Promise<Result<Output>> => runHandler(config, input);
}