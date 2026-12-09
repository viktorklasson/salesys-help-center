import type { Endpoint } from '@/payload-types';

export type EndpointParameter = NonNullable<Endpoint['parameters']>[number];
