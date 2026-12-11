import type { Book } from "../types/book.type";
import type { Library } from "../types/library.type";

export const calculateBookPrice = (book: Book, library: Library): number => {
  return library.price?.total ?? library.pagePrice * book.pages + library.extraFees;
};
