export type Book = {
  id: number;
  title: string;
  pages: number;
  thumbnailUrl: string | null;
  avgRating: number;
  ratingCount: number;
  categories: { id: number; name: string }[];
  hasFile: boolean;
  price?: {
    libraryId: number;
    pageCount: number;
    pagePrice: number;
    extraFees: number;
    total: number;
  };
};

export type BookCategory = {
  id: number;
  name: string;
};
