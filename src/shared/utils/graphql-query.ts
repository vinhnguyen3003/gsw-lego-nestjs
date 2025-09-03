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

/**
 * Utility functions for handling filters and query building
 */

/**
 * Builds a GraphQL query string from filter object
 * @param baseQuery - Base query string (e.g., from pagination)
 * @param filter - Filter object from DTO
 * @returns Formatted query string
 */
export function buildGraphqlQuery(
  baseQuery: string,
  filter: Record<string, any>,
): string {
  const queryParts: string[] = [];

  if (baseQuery) {
    queryParts.push(baseQuery);
  }

  Object.entries(filter).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      if (Array.isArray(value)) {
        if (value.length > 0) {
          const orValues = value.map((v) => `${v}`).join(' OR ');
          queryParts.push(`${key}:${orValues}`);
        }
      } else {
        queryParts.push(`${key}:${value}`);
      }
    }
  });

  return queryParts.join(' ');
}

export function isValidShopifyOrderGid(gid: string): boolean {
  return /^gid:\/\/shopify\/Order\/\d+$/.test(gid);
}

export function extractShopifyOrderId(gid: string): string | null {
  const match = gid.match(/^gid:\/\/shopify\/Order\/(\d+)$/);

  return match ? match[1] : null;
}
