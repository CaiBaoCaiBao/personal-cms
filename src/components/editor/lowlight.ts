import { common, createLowlight } from "lowlight";

export const editorLowlight = createLowlight(common);

editorLowlight.registerAlias({
    typescript: ["tsx"],
    javascript: ["jsx"],
    xml: ["html"],
});
