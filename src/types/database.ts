export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      categories: {
        Row: {
          id: string;
          slug: string;
          name_pt: string;
          name_en: string;
          description_pt: string | null;
          description_en: string | null;
          cover_image_url: string | null;
          cover_storage_path: string | null;
          display_order: number;
          is_published: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          name_pt: string;
          name_en: string;
          description_pt?: string | null;
          description_en?: string | null;
          cover_image_url?: string | null;
          cover_storage_path?: string | null;
          display_order?: number;
          is_published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["categories"]["Insert"]>;
        Relationships: [];
      };
      photographs: {
        Row: {
          id: string;
          category_id: string;
          title_pt: string | null;
          title_en: string | null;
          description_pt: string | null;
          description_en: string | null;
          image_url: string;
          storage_path: string | null;
          display_order: number;
          is_published: boolean;
          show_on_homepage: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          category_id: string;
          title_pt?: string | null;
          title_en?: string | null;
          description_pt?: string | null;
          description_en?: string | null;
          image_url: string;
          storage_path?: string | null;
          display_order?: number;
          is_published?: boolean;
          show_on_homepage?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["photographs"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "photographs_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
        ];
      };
      administrator_profiles: {
        Row: {
          id: string;
          user_id: string;
          role: "administrator";
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          role?: "administrator";
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["administrator_profiles"]["Insert"]>;
        Relationships: [];
      };
      contact_messages: {
        Row: {
          id: string;
          name: string;
          email: string;
          subject: string;
          message: string;
          status: "new" | "reviewed" | "archived";
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          email: string;
          subject: string;
          message: string;
          status?: "new" | "reviewed" | "archived";
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["contact_messages"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      is_administrator: {
        Args: Record<string, never>;
        Returns: boolean;
      };
      consume_admin_upload_slot: {
        Args: Record<string, never>;
        Returns: boolean;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
