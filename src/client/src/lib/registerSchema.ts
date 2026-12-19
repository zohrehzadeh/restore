import { z } from "zod";

type RegisterValidationMessages = {
    displayNameRequired: string;
    emailInvalid: string;
    passwordMin: string;
};

export const createRegisterSchema = (messages: RegisterValidationMessages) => z.object({
    displayName: z.string().min(1, {
        message: messages.displayNameRequired
    }),
    email: z.string().email(messages.emailInvalid),
    password: z.string().min(6, {
        message: messages.passwordMin
    })
});

export type RegisterSchema = z.infer<ReturnType<typeof createRegisterSchema>>;
