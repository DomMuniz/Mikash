export type AuthFormField =
  | "name"
  | "email"
  | "password"
  | "confirmPassword"
  | "form";

export interface AuthFormState {
  errors?: Partial<Record<AuthFormField, string[]>>;
  /** Valores devolvidos para repopular os campos (nunca a senha). */
  values?: { name?: string; email?: string };
}

export const initialAuthFormState: AuthFormState = {};