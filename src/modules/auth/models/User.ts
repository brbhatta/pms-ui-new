import {z} from "zod";

export const userSchema = z.object({
    id: z.string(),
    email: z.email(),
    name: z.string(),
    role: z.enum(['admin', 'user', 'guest']).optional(),
    photoURL: z.string().optional(),
    createdAt: z.string().optional(),
});

export type User = z.infer<typeof userSchema>;
