import { Platform } from 'react-native';
import dxftTemplates, { DXFTemplateEntry } from './dxftTemplates';

type DXFTemplateBundle = {
  [id: string]: string;
};

const dxfContentCache: DXFTemplateBundle = {};

const TEMPLATE_FILES: { id: string; file: string }[] = [
  { id: 'tm-431', file: 'Ceco.NET-Equipment-Sports-Gym-Fitness-Tm-431.dxf' },
  { id: 'tm-457', file: 'Ceco.NET-Equipment-Sports-Gym-Fitness-Tm-457.dxf' },
  { id: 'tm-458', file: 'Ceco.NET-Equipment-Sports-Gym-Fitness-Tm-458.dxf' },
  { id: 'tm-472', file: 'Ceco.NET-Equipment-Sports-Gym-Fitness-Tm-472.dxf' },
  { id: 'tm-473', file: 'Ceco.NET-Equipment-Sports-Gym-Fitness-Tm-473.dxf' },
  { id: 'tm-431-2', file: 'Ceco.NET-Equipment-Sports-Gym-Fitness-Tm-431.dxf' },
];

const TEMPLATE_ASSET_MAP: { [id: string]: number } = {
  'tm-431': require('../templates/Ceco.NET-Equipment-Sports-Gym-Fitness-Tm-431.dxf') as number,
  'tm-457': require('../templates/Ceco.NET-Equipment-Sports-Gym-Fitness-Tm-457.dxf') as number,
  'tm-458': require('../templates/Ceco.NET-Equipment-Sports-Gym-Fitness-Tm-458.dxf') as number,
  'tm-472': require('../templates/Ceco.NET-Equipment-Sports-Gym-Fitness-Tm-472.dxf') as number,
  'tm-473': require('../templates/Ceco.NET-Equipment-Sports-Gym-Fitness-Tm-473.dxf') as number,
  'tm-431-2': require('../templates/Ceco.NET-Equipment-Sports-Gym-Fitness-Tm-431.dxf') as number,
};

export async function loadDXFTemplateContent(templateId: string): Promise<string> {
  if (dxfContentCache[templateId]) {
    return dxfContentCache[templateId];
  }

  const templateInfo = TEMPLATE_FILES.find(t => t.id === templateId);
  if (!templateInfo) {
    throw new Error(`Template not found: ${templateId}`);
  }

  const templateEntry = dxftTemplates.find(t => t.id === templateId);
  const fileName = templateEntry?.file || templateInfo.file;

  if (Platform.OS === 'web') {
    const response = await fetch(`/Templates/${fileName}`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const content = await response.text();
    dxfContentCache[templateId] = content;
    return content;
  }

  const { Asset } = require('expo-asset') as typeof import('expo-asset');
  const { readAsStringAsync } = require('expo-file-system/legacy') as typeof import('expo-file-system/legacy');

  const assetModule = TEMPLATE_ASSET_MAP[templateId];
  if (!assetModule) {
    throw new Error(`Template asset not found: ${templateId}`);
  }

  try {
    const asset = Asset.fromModule(assetModule);
    await asset.downloadAsync();

    if (!asset.localUri) {
      throw new Error('Failed to download template asset');
    }

    const content = await readAsStringAsync(asset.localUri);
    dxfContentCache[templateId] = content;
    return content;
  } catch {
    throw new Error(`Could not load template: ${fileName}. Please use Upload to select a DXF file instead.`);
  }
}

export function getTemplateInfo(templateId: string): DXFTemplateEntry | undefined {
  return dxftTemplates.find(t => t.id === templateId);
}

export { dxftTemplates, TEMPLATE_FILES };