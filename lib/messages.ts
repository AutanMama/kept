/** Messages from the popup to the background worker. */
export type Message = { type: "update-all" } | { type: "retry"; siteId: string };
