export interface Product {
  id: string;
  title: string;
  brand: string;
  category: string;
  price: number;
  rating: number;
  reviewCount: number;
  emoji: string;
  tint: string;
}

export interface Review {
  author: string;
  stars: number;
  text: string;
}

export interface Cart {
  items: { productId: string; title: string; price: number; qty: number }[];
  count: number;
}

export interface Address {
  street: string;
  city: string;
  zip: string;
}
