import { IBrand, ICategory, ISubcategory } from './iproducts';

export interface Icart {
  status: string;
  numOfCartItems: number;
  cartId: string;
  data: CartData;
}

export interface CartData {
  _id: string;
  cartOwner: string;
  products: CartProductItem[];
  createdAt: string;
  updatedAt: string;
  __v: number;
  totalCartPrice: number;
}

export interface CartProductItem {
  count: number;
  _id: string;
  product: CartProductDetails;
  price: number;
}

export interface CartProductDetails {
  subcategory: ISubcategory[];
  _id: string;
  title: string;
  quantity?: number;
  imageCover: string;
  category: ICategory;
  brand: IBrand;
  ratingsAverage: number;
  id: string;
}
