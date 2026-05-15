export type DXFTemplateEntry = {
  id: string;
  name: string;
  displayName: string;
  description: string;
  layers: string[];
  thumbnail: string;
  file: string;
};

const dxftTemplates: DXFTemplateEntry[] = [
  {
    id: 'tm-431',
    name: 'Ceco.NET-Equipment-Sports-Gym-Fitness-Tm-431.dxf',
    displayName: 'Template 1',
    description: 'FIFA Soccer Field with Goal Net & Technical Area',
    layers: ['ceco.net 431 FIFA futbol soccer field', 'ceco.net 431 Goal net', 'ceco.net 431 tecnical area'],
    thumbnail: 'soccer-field',
    file: 'Ceco.NET-Equipment-Sports-Gym-Fitness-Tm-431.dxf',
  },
  {
    id: 'tm-457',
    name: 'Ceco.NET-Equipment-Sports-Gym-Fitness-Tm-457.dxf',
    displayName: 'Template 2',
    description: 'Sports Gym Fitness Layout',
    layers: ['ceco.net 457'],
    thumbnail: 'gym-layout',
    file: 'Ceco.NET-Equipment-Sports-Gym-Fitness-Tm-457.dxf',
  },
  {
    id: 'tm-458',
    name: 'Ceco.NET-Equipment-Sports-Gym-Fitness-Tm-458.dxf',
    displayName: 'Template 3',
    description: 'Multi-Layer Sports Court',
    layers: ['ceco.net 1', 'ceco.net 458'],
    thumbnail: 'sports-court',
    file: 'Ceco.NET-Equipment-Sports-Gym-Fitness-Tm-458.dxf',
  },
  {
    id: 'tm-472',
    name: 'Ceco.NET-Equipment-Sports-Gym-Fitness-Tm-472.dxf',
    displayName: 'Template 4',
    description: 'Sports Field Layout',
    layers: ['0'],
    thumbnail: 'field-layout',
    file: 'Ceco.NET-Equipment-Sports-Gym-Fitness-Tm-472.dxf',
  },
  {
    id: 'tm-473',
    name: 'Ceco.NET-Equipment-Sports-Gym-Fitness-Tm-473.dxf',
    displayName: 'Template 5',
    description: 'Softball Field with Grass Perimeter',
    layers: ['ceco.net 473 grass perimeter', 'ceco.net 473 softball field'],
    thumbnail: 'softball-field',
    file: 'Ceco.NET-Equipment-Sports-Gym-Fitness-Tm-473.dxf',
  },
  {
    id: 'tm-431-2',
    name: 'Ceco.NET-Equipment-Sports-Gym-Fitness-Tm-431.dxf',
    displayName: 'Template 6',
    description: 'Additional Soccer Field Layout',
    layers: ['ceco.net 431 FIFA futbol soccer field', 'ceco.net 431 Goal net'],
    thumbnail: 'soccer-field',
    file: 'Ceco.NET-Equipment-Sports-Gym-Fitness-Tm-431.dxf',
  },
];

export default dxftTemplates;