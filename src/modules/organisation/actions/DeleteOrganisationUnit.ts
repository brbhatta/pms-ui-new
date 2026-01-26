import {ActionType} from "@framework/state";
import {makeApiRequest} from "@framework/api";
import i18n from "@app/utils/i18n.ts";

export const DeleteOrganisationUnit: ActionType<[string], string> = {
  key: 'organisationUnit.delete',
  action: async (id: string): Promise<string> => {
    await makeApiRequest(`/v1/organisation-units/${id}`, {
      method: 'DELETE',
    });
    return id;
  },
  successMessageFactory: () => ({
    code: 'organisation.unit.deleted',
    title: i18n.t('Success'),
    message: 'Organisation unit deleted successfully.'
  }),
  errorMessageFactory: () => ({
    code: 'failed.to.delete.organisation.unit',
    title: i18n.t('Failed'),
    message: 'Could not delete organisation unit! Please try again.'
  }),
};
