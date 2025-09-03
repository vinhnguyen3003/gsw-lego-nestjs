export const getAllItemTagsByFilterCacheKey = (
  tags: string[],
  groupBy: string,
) => `item_tags:group_by:${groupBy}:tag_id:${tags}`;
