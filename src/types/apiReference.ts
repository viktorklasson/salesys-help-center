import type { ApiType, Endpoint } from '@/payload-types';

export type EndpointParameter = NonNullable<Endpoint['parameters']>[number];

export type ApiTypeField = NonNullable<ApiType['fields']>[number];

export type ApiTypesByName = Map<string, ApiType>;

export type ParameterRowProps = {
  name: string;
  type?: string | null;
  location?: string;
  description?: string | null;
  required?: boolean | null;
  apiType?: ApiType;
};
