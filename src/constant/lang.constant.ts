const LANG_CONSTANT = {
    EN: "en",
    VI: "vi",
    /** 前台无前缀的默认语言。后台管理的源语言可以切换，不固定等于 DEFAULT。 */
    DEFAULT: "cn",
    TW: "tw",
} as const;

export const LOCALS = Object.values(LANG_CONSTANT);

export const LANG_MAP = {
    [LANG_CONSTANT.EN]: "英文",
    [LANG_CONSTANT.VI]: "越南语",
    [LANG_CONSTANT.DEFAULT]: "中文-简体",
    [LANG_CONSTANT.TW]: "中文-繁体",
} as const;

export const PREFIXED_LOCALS = LOCALS.filter(
    (locale) => locale !== LANG_CONSTANT.DEFAULT,
);

export { LANG_CONSTANT };