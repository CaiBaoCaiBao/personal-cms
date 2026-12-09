declare module "speakingurl" {
    function getSlug(
        input: string,
        opts?: { separator?: string;[key: string]: unknown }
    ): string;
    export default getSlug;
}