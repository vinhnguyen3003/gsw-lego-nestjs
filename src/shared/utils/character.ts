import { CharacterMetadata } from '@shared/types';

export function extractItemIdsFromMetadata(
  metadata?: CharacterMetadata,
): string[] {
  if (!metadata) return [];
  return [
    metadata.headId,
    metadata.legsId,
    metadata.hatAndHairId,
    metadata.bodyId,
    metadata.extraAccessoryId,
  ].filter(Boolean);
}
