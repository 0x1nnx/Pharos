import type { PlatformAssetType, ScopeAsset } from '../types/platform';
import type { AssetType, OutOfScopeEntry, ScopeData, ScopeEntry } from '../types/roe';

export function mapRoeAssetTypeToPlatform(assetType: AssetType): PlatformAssetType {
  switch (assetType) {
    case 'IP Address':
      return 'IPv4 Address';
    case 'IP Range':
      return 'CIDR Range';
    case 'CIDR Network':
      return 'CIDR Range';
    case 'External Network':
      return 'External Asset';
    case 'Cloud Asset':
      return 'Cloud Resource';
    case 'Other Authorized Asset':
      return 'Other Explicitly Authorized Asset';
    default:
      return assetType;
  }
}

export function mapPlatformAssetTypeToRoe(assetType: PlatformAssetType): AssetType {
  switch (assetType) {
    case 'IPv4 Address':
    case 'IPv6 Address':
      return 'IP Address';
    case 'CIDR Range':
      return 'CIDR Network';
    case 'API':
      return 'Web Application';
    case 'External Asset':
      return 'External Network';
    case 'Cloud Resource':
      return 'Cloud Asset';
    case 'Mobile Application':
    case 'Other Explicitly Authorized Asset':
      return 'Other Authorized Asset';
    default:
      return assetType;
  }
}

/**
 * Converts Scope Management assets into ROE ScopeData so ROE Generator
 * and Scope Management stay unified.
 */
export function scopeAssetsToRoeScope(assets: ScopeAsset[]): ScopeData {
  const inScope: ScopeEntry[] = [];
  const outOfScope: OutOfScopeEntry[] = [];

  for (const asset of assets) {
    const roeType = mapPlatformAssetTypeToRoe(asset.assetType);
    if (asset.classification === 'Out of Scope') {
      outOfScope.push({
        id: asset.id,
        assetType: roeType,
        assetIdentifier: asset.identifier,
        reason: asset.description,
        notes: asset.notes,
      });
    } else {
      inScope.push({
        id: asset.id,
        assetType: roeType,
        assetIdentifier: asset.identifier,
        description: asset.description,
        authorizationStatus:
          asset.classification === 'Pending Authorization'
            ? 'Pending Written Approval'
            : asset.authorizationStatus,
        notes: asset.notes,
      });
    }
  }

  return { inScope, outOfScope };
}

/**
 * Converts ROE ScopeData edits back into ScopeAsset[] while preserving asset codes
 * and platform-specific asset types when IDs match.
 */
export function roeScopeToScopeAssets(
  roeScope: ScopeData,
  existingAssets: ScopeAsset[]
): ScopeAsset[] {
  const existingById = new Map(existingAssets.map((a) => [a.id, a]));
  const result: ScopeAsset[] = [];
  let seq = 1;

  for (const entry of roeScope.inScope) {
    const prev = existingById.get(entry.id);
    const classification =
      entry.authorizationStatus === 'Pending Written Approval'
        ? 'Pending Authorization'
        : 'In Scope';
    result.push({
      id: entry.id,
      assetCode: prev?.assetCode ?? `AST-${String(seq).padStart(3, '0')}`,
      assetType: prev ? prev.assetType : mapRoeAssetTypeToPlatform(entry.assetType),
      identifier: entry.assetIdentifier,
      description: entry.description,
      authorizationStatus: entry.authorizationStatus,
      classification,
      notes: entry.notes,
      ownerOrganization: prev?.ownerOrganization ?? '',
      authorizationSource: prev?.authorizationSource ?? '',
      authorizationDocRef: prev?.authorizationDocRef ?? '',
      matrixStatus: prev?.matrixStatus ?? 'Pending',
      permittedActivities: prev?.permittedActivities ?? '',
      prohibitedActivities: prev?.prohibitedActivities ?? '',
      additionalApprovalReq: prev?.additionalApprovalReq ?? '',
      validityStart: prev?.validityStart ?? '',
      validityEnd: prev?.validityEnd ?? '',
      thirdPartyDependency: prev?.thirdPartyDependency ?? '',
      thirdPartyApproved: prev?.thirdPartyApproved ?? false,
    });
    seq++;
  }

  for (const entry of roeScope.outOfScope) {
    const prev = existingById.get(entry.id);
    result.push({
      id: entry.id,
      assetCode: prev?.assetCode ?? `AST-${String(seq).padStart(3, '0')}`,
      assetType: prev ? prev.assetType : mapRoeAssetTypeToPlatform(entry.assetType),
      identifier: entry.assetIdentifier,
      description: entry.reason,
      authorizationStatus: 'Pending Written Approval',
      classification: 'Out of Scope',
      notes: entry.notes,
      ownerOrganization: prev?.ownerOrganization ?? '',
      authorizationSource: prev?.authorizationSource ?? '',
      authorizationDocRef: prev?.authorizationDocRef ?? '',
      matrixStatus:
        prev?.matrixStatus === 'Revoked' || prev?.matrixStatus === 'Expired'
          ? prev.matrixStatus
          : 'Not Authorized',
      permittedActivities: prev?.permittedActivities ?? '',
      prohibitedActivities: prev?.prohibitedActivities ?? 'All security testing strictly prohibited',
      additionalApprovalReq: prev?.additionalApprovalReq ?? '',
      validityStart: prev?.validityStart ?? '',
      validityEnd: prev?.validityEnd ?? '',
      thirdPartyDependency: prev?.thirdPartyDependency ?? '',
      thirdPartyApproved: prev?.thirdPartyApproved ?? false,
    });
    seq++;
  }

  return result;
}
