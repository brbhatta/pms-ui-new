import {ActionType} from "@framework/state";
import {makeApiRequest} from "@framework/api";
import {OrganisationUnit, OrganisationUnitPayload} from "@modules/organisation/models/OrganisationUnit.ts";
import i18n from '@app/utils/i18n';

export const SaveOrganisationUnit: ActionType<[values: OrganisationUnitPayload, id?: string], OrganisationUnit> = {
  key: 'organisationUnit.save',
  action: async (values: OrganisationUnitPayload, id?: string): Promise<OrganisationUnit> => {
    const path = id ? `/v1/organisation-units/${id}` : `/v1/organisation-units`;
    const response = await makeApiRequest(path, {
      method: id ? 'PUT' : 'POST',
      body: JSON.stringify(values),
    });
    return response.payload as OrganisationUnit;
  },
  successMessageFactory: () => ({
    code: 'organisation.unit.saved',
    title: i18n.t('Success'),
    message: i18n.t('Organisation unit saved successfully.')
  }),
  errorMessageFactory: () => ({
    code: 'failed.to.save.organisation.unit',
    title: i18n.t('Failed'),
    message: 'Could not save organisation unit! Please try again.'
  }),
};
