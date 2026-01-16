import {EntityType} from "@framework/state";
import {User, userSchema} from "@modules/auth/models/User.ts";

export const CurrentUserEntity = (): EntityType<User> => {
	return {
		// Use the dot-delimited key to match the framework.byKey entries used elsewhere
		key: 'auth.currentUser',
		fetchUrl: "http://localhost/api/v1/current-user",
		transform: userSchema.parse,
		fetchErrorMessageFactory: () => ({
			code: 'failed.to.current.user',
			message: 'User not found!'
		})
	};
};
