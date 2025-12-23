import type { CubeQuery, CubeResponse, CubeMetadata, CubeField } from '../types';

// Use proxy in dev to avoid CORS issues
const CUBE_ENDPOINT = '/cubejs-api/v1';

export interface CubeClientOptions {
  endpoint?: string;
}

export class CubeClient {
  private endpoint: string;

  constructor(options: CubeClientOptions = {}) {
    this.endpoint = options.endpoint || CUBE_ENDPOINT;
  }

  async query<T = Record<string, unknown>>(query: CubeQuery): Promise<CubeResponse<T>> {
    const response = await fetch(`${this.endpoint}/load`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`CUBE API error: ${response.status} - ${error}`);
    }

    return response.json();
  }

  async fetchMetadata(): Promise<CubeMetadata[]> {
    const response = await fetch(`${this.endpoint}/meta`);

    if (!response.ok) {
      throw new Error(`Failed to fetch CUBE metadata: ${response.status}`);
    }

    const data = await response.json();
    return this.parseCubeMetadata(data.cubes || []);
  }

  private parseCubeMetadata(cubes: any[]): CubeMetadata[] {
    return cubes.map((cube) => ({
      name: cube.name,
      title: cube.title || cube.name,
      description: cube.description,
      dimensions: (cube.dimensions || []).map((d: any) => this.parseField(cube.name, d, 'dimension')),
      measures: (cube.measures || []).map((m: any) => this.parseField(cube.name, m, 'measure')),
    }));
  }

  private parseField(cubeName: string, field: any, kind: 'dimension' | 'measure'): CubeField {
    const fieldType = this.mapType(field.type);
    // field.name from CUBE API is already "cubeName.fieldName"
    const fullName = field.name;
    // Extract just the field name (after the dot)
    const shortName = field.name.includes('.') ? field.name.split('.').pop() : field.name;
    return {
      name: shortName,
      title: field.shortTitle || field.title || shortName,
      type: fieldType,
      kind,
      cubeName,
      fullName,
      isTimeDimension: field.type === 'time',
      description: field.description,
    };
  }

  private mapType(cubeType: string): 'string' | 'number' | 'time' | 'boolean' {
    switch (cubeType) {
      case 'time':
        return 'time';
      case 'number':
        return 'number';
      case 'boolean':
        return 'boolean';
      default:
        return 'string';
    }
  }
}

// Singleton instance
export const cubeClient = new CubeClient();
