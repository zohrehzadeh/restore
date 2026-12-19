import { z } from "zod";

type LoginValidationMessages = {
    emailInvalid: string;
    passwordMin: string;
};

export const createLoginSchema = (messages: LoginValidationMessages) => z.object({
    email: z.string().email(messages.emailInvalid),
    password: z.string().min(6, {
        message: messages.passwordMin
    })
});

export type LoginSchema = z.infer<ReturnType<typeof createLoginSchema>>;
