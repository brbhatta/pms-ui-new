import { organisationUnitSchema, OrganisationUnit } from '../models/OrganisationUnit.ts';
import {EntityListType} from "@framework/state";

export const OrganisationUnitListEntityKey = 'organisationUnits/list';

export const OrganisationUnitListEntity = (search?: string): EntityListType<OrganisationUnit> => {
  return {
    key: OrganisationUnitListEntityKey,
    fetchUrl: `/v1/organisation-units`,
    query: {
      search,
    },
    pageSize: 26,
    itemTransform: organisationUnitSchema.parse,
    fetchErrorMessageFactory: () => ({code: 'failed.to.load.organisation-units', message: 'Failed to load organisation units!'})
  };
};
