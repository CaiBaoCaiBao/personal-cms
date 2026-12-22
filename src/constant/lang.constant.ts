const LANG_CONSTANT = {
    EN: "en-us",
    VI: "vi-vn",
    DEFAULT: "zh-cn",
} as const;

export const LOCALS = Object.values(LANG_CONSTANT);

export const PREFIXED_LOCALS = LOCALS.filter(
    (locale) => locale !== LANG_CONSTANT.DEFAULT,
);

export { LANG_CONSTANT };