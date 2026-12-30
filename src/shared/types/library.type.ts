export type LibraryBookPrice = {
  bookId: number;
  pageCount: number;
  pagePrice: number;
  extraFees: number;
  total: number;
};

export type Library = {
  id: number;
  title: string;
  location: string;
  latitude: number;
  longitude: number;
  pagePrice: number;
  extraFees: number;
  avgRating?: number;
  ratingCount?: number;
  price?: LibraryBookPrice;
};

export type LibraryMarker = {
  id: number;
  title: string;
  latitude: number;
  longitude: number;
  location?: string;
  pagePrice?: number;
  extraFees?: number;
  price?: LibraryBookPrice;
};
