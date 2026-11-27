export type AuthMode =
  | "login"
  | "signup"
  | "forgot-password"
  | "reset-password";

export type AuthFormData = {
  name: string;
  email: string;
  password: string;
};
