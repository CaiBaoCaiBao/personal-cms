import "server-only";
import { HandlerConfig, runHandler } from "./run-handler";
import { Result } from "./result";

export function actionHandler<Input, Output, Form = Input>(
    config: HandlerConfig<Input, Output, Form>
): (input: Form) => Promise<Result<Output>> {
    return (input) => runHandler(config, input);
}
