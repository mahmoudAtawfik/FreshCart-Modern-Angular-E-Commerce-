import { environment } from "../../../environments/environment";

export const apiUrls = {
  //! product
  allProduct: `${environment.apiUrl}products`,
  //! category
  allcategory: `${environment.apiUrl}categories`,
  //sup category
  supcategory: `${environment.apiUrl}subcategories`,
  //! brands
  allbrands: `${environment.apiUrl}brands`,
  //auth
  auth: `${environment.apiUrl}auth/`,
  updateMe: `${environment.apiUrl}users/`,
  addresses: `${environment.apiUrl}addresses/`,
  //wishList
  wishlist: `${environment.apiUrl}wishlist`,
  //cart
  cart: `${environment.apiUrl}cart`,
  //orders
  order: `${environment.apiUrl}orders/`,
  // reviews
  reviews: `${environment.apiUrl}reviews/`,
}
