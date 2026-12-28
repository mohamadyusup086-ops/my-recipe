export interface User {
  id: number;
  name: string;
  email: string;
  created_at?: string;
  recipe_count?: number;
  favorite_count?: number;
}

export interface Category {
  id: number;
  name: string;
  recipe_count: number;
}

export interface Recipe {
  id: number;
  title: string;
  description: string | null;
  cook_time: number;
  servings: number;
  category: { id: number; name: string };
  author: { id: number; name: string };
  photo_name: string | null;
  photo_url: string | null;
  video_url: string | null;
  video_id: string | null;
  is_favorite: boolean;
  is_owner: boolean;
  created_at: string;
  updated_at: string;
}

export interface RecipeDetail extends Recipe {
  ingredients: string;
  ingredients_list: string[];
  steps: string;
  steps_list: string[];
}

export interface RecipePayload {
  title: string;
  description?: string;
  category_id: number;
  cook_time: number;
  servings: number;
  ingredients: string;
  steps: string;
  video_url?: string;
}

export interface PickedImage {
  uri: string;
  name: string;
  type: string;
}

export interface ApiErrorData {
  message: string;
  errors?: Record<string, string>;
}
