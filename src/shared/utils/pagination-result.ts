export const extractPaginateResult = (data: [], limit = 10, offset = 0) => {
  const rows = data.slice(offset, offset + limit);

  return { rows, total: data.length, limit, offset };
};
