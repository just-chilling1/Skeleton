export interface ProductProject {
  id: string;
  user_id: string;
  title: string;
  niche: string;
  status: string;
  outline: string[];
  book_content: string;
  sales_page_html: string;
  slug: string;
  published: boolean;
  created_at: string;
  updated_at: string;
}

export interface NicheSuggestion {
  niche: string;
  subniches: string[];
  marketSize: string;
  competition: string;
  profitPotential: string;
  description: string;
}
