export interface ISubcategory {
  _id: string;
  name: string;
  slug: string;
  category: string;
}

export interface ICategory {
  _id: string;
  name: string;
  slug: string;
  image: string;
}

export interface IBrand {
  _id: string;
  name: string;
  slug: string;
  image: string;
}

export interface IReviewUser {
  _id: string;
  name: string;
}

export interface IReview {
  _id: string;
  review: string;
  rating: number;
  product: string;
  user?: IReviewUser | null;
  createdAt: string;
  updatedAt: string;
}

export interface Iproducts {
  sold: number;
  images: string[];
  subcategory: ISubcategory[];
  ratingsQuantity: number;
  _id: string;
  title: string;
  slug: string;
  description: string;
  quantity: number;
  price: number;
  priceAfterDiscount?: number;
  imageCover: string;
  category: ICategory;
  brand: IBrand;
  ratingsAverage: number;
  createdAt: string;
  updatedAt: string;
  reviews?: IReview[];
  id: string;
}
