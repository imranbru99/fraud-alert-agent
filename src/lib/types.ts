export type ActionState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  success?: string;
};

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  city: string;
  notifyInApp: boolean;
};

export type Session = {
  user: SessionUser;
  roles: string[];
  permissions: string[];
};
