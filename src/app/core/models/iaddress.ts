export interface IAddressPayload {
  name: string;
  details: string;
  phone: string;
  city: string;
}

export interface IAddress extends IAddressPayload {
  _id: string;
}

export interface IAddressesResponse {
  status: string;
  results?: number;
  message?: string;
  data: IAddress[];
}

export interface ISingleAddressResponse {
  status: string;
  data: IAddress;
}
