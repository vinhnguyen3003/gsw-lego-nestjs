import { PaginationDTO } from '@shared/models/pagination.dto';

export function normalizePrintifyPaginateResult(dto: PaginationDTO) {
  const limit = dto.limit || 10;
  const offset = dto.offset || 0;

  const page = Math.floor(offset / limit) + 1;

  return {
    limit,
    page,
  };
}
