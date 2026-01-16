import {z} from "zod";

export const userIdentitySchema = z.object({
    accessToken: z.string(),
    tokenType: z.string(),
})

export type UserIdentity = z.infer<typeof userIdentitySchema>