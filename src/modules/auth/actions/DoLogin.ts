import {ActionType} from "@framework/state";
import {makeApiRequest} from "@framework/api";
import {UserIdentity, userIdentitySchema} from "@modules/auth/models/UserIdentity";

export type LoginCredentials = {
    email: string;
    password: string;
}

export const DoLogin: ActionType<[LoginCredentials], UserIdentity> = {
    key: 'auth.user',
    action: async (args) => {
        const identity = await makeApiRequest('http://localhost/api/v1/login', {
            method: 'POST',
            body: JSON.stringify(args),
        });

        return userIdentitySchema.parse(identity.payload);
    },
    errorMessageFactory: () => ({
        code: 'failed.to.login',
        message: 'Could not log in! Please check your credentials and try again.'
    }),
};
