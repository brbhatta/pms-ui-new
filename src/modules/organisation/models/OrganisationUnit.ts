import {z} from 'zod';
import {metaDataSchema} from '@framework/state';

export type OrganisationUnitPayload = {
  name: string;
  code: string;
  type: string;
  parent_id: string | null;
  level: number | null;
};

export const organisationUnitSchema: z.ZodType<any> = z.object({
  id: z.string(),
  name: z.string(),
  code: z.string(),
  type: z.string(),
  level: z.number().nullable(),
  parent_id: z.string().nullable(),
  parent: z.lazy(() => organisationUnitSchema).nullable(),
  metadata: z.object(metaDataSchema).nullable(),
});

export type OrganisationUnit = z.infer<typeof organisationUnitSchema>;
