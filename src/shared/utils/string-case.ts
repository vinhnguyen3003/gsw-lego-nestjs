import { instanceToPlain } from 'class-transformer';

export const normalizeDTO = (dto: any): any => {
  const plainObj = instanceToPlain(dto);

  return toSnakeCaseKeys(plainObj);
};

export const toSnakeCaseKeys = (obj: any): any => {
  if (Array.isArray(obj)) {
    return obj.map((item) => toSnakeCaseKeys(item));
  }

  if (obj !== null && typeof obj === 'object') {
    return Object.keys(obj).reduce((acc, key) => {
      const snakeKey = key.replace(/([A-Z])/g, '_$1').toLowerCase();
      acc[snakeKey] = toSnakeCaseKeys(obj[key]);

      return acc;
    }, {} as any);
  }

  return obj;
};
