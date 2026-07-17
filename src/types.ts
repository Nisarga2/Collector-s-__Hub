export type CollectionName = 'Owned' | 'Wishlist' | 'Selling';
export type Rarity = 'Common' | 'Rare' | 'Epic' | 'Legendary';

export interface SellerProfile {
  id: number;
  name: string;
  avatar: string;
  rating: number;
  joinDate: string;
  totalListings: number;
  location: string;
  about: string;
}

export interface Listing {
  id: number;
  title: string;
  category: string;
  condition: string;
  price: number;
  seller: string;
  location: string;
  image: string;
  description: string;
  addedAt: string;
  estimatedValue: number;
  rarity: Rarity;
  sellerProfile?: SellerProfile;
}

export interface FeedPost {
  id: number;
  user: string;
  handle: string;
  avatar: string;
  image: string;
  caption: string;
  category: string;
  likes: number;
  comments: number;
  saved: boolean;
  liked: boolean;
}

export interface CollectionItem {
  id: number;
  title: string;
  category: string;
  image: string;
  dateAdded: string;
  estimatedValue: number;
  collection: CollectionName;
}
