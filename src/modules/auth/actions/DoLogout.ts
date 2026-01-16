import {ActionType} from "@framework/state";
import {makeApiRequest} from "@framework/api";

export const DoLogout: ActionType<any> = {
    key: 'auth.logout',
    action: async () => {
        await makeApiRequest('http://localhost/api/v1/logout', {
            method: 'POST',
        })
    },
    errorMessageFactory: () => ({
        code: 'failed.to.logout',
        message: 'Could not log out! Please try again.'
    }),
}