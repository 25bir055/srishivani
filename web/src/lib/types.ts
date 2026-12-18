export type Category = { _id: string; name: string; slug: string };
export type Product = {
  _id: string; name: string; slug: string; category: Category | string; description: string;
  price: number; mrp: number; stock: number; sizes: string[]; colours: { name: string; hex: string }[];
  images: { url: string; publicId?: string }[]; isNewArrival: boolean; isBestSeller: boolean;
  ratingAvg: number; ratingCount: number;
};
export type ProductList = { items: Product[]; page: number; pages: number; total: number };
export type Review = { _id: string; rating: number; text: string; user?: { name: string }; createdAt: string };
