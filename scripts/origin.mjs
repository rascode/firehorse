// Public origin of the Firehorse site. The build stamps this into canonical
// URLs, the sitemap, the npm tarball URL and the agent docs.
export const ORIGIN = "https://firehorse.design";
export const HOST = "firehorse.design";

// These hosts stay attached to the worker so existing links resolve, then 301 here.
export const ALIAS_HOSTS = ["www.firehorse.design", "firehorse.rascode.dev"];
