import * as dayjs from 'dayjs';

import { GraphqlPaginationParams, OffsetPaginationParams } from '@shared/types';

export const buildGraphqlPaginationWithDate = (
  dto: OffsetPaginationParams,
): GraphqlPaginationParams => {
  const { limit = 10, offset = 0, cursorMap, fromDate, toDate } = dto;

  let first = limit;
  let after: string | undefined;

  if (offset !== 0 && cursorMap?.has(offset)) {
    after = cursorMap.get(offset);
  }

  let queryParts: string[] = [];

  if (fromDate) {
    queryParts.push(`updated_at:>=${dayjs(fromDate).format('YYYY-MM-DD')}`);
  }
  if (toDate) {
    queryParts.push(`updated_at:<=${dayjs(toDate).format('YYYY-MM-DD')}`);
  }

  return {
    first,
    after,
    query: queryParts.length > 0 ? queryParts.join(' ') : undefined,
  };
};
