export interface IUpdateMeBody {
  name: string;
  email: string;
  phone: string;
}

export interface IUpdateMeResponse {
  message: string;
  user: {
    name: string;
    email: string;
    role: string;
  };
}
