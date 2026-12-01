export interface IReviewPayload {
  review: string;
  rating: number;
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

export interface IReviewsResponse {
  results: number;
  metadata?: {
    currentPage: number;
    numberOfPages: number;
    limit: number;
  };
  data: IReview[];
}

export interface ISingleReviewResponse {
  data: IReview;
}
