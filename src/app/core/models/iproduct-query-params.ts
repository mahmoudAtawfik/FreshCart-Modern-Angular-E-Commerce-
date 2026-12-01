export interface IProductQueryParams {
    limit?: number;
    sort?: string;
    fields?: string;
    'price[gte]'?: number;
    'price[lte]'?: number;
    page?: number;
    keyword?: string;
    brand?: string;
    'category[in]'?: string[];
}
