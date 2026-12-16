export type LocalizedText = {
  pt: string;
  en: string;
};

export type Category = {
  id: string;
  slug: string;
  name: LocalizedText;
  description: LocalizedText | null;
  coverImageUrl: string | null;
  coverStoragePath: string | null;
  displayOrder: number;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
};

export type Photograph = {
  id: string;
  categoryId: string;
  title: LocalizedText | null;
  description: LocalizedText | null;
  imageUrl: string;
  displayOrder: number;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
};
