export interface RequestWithUser {
  user: {
    sub: string;
    email: string;
  };
}

export interface RequestWithApiKey {
  apiKey: string;
  user: {
    sub: string;
    email: string;
  };
}
