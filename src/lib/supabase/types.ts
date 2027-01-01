export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      addresses: {
        Row: {
          chosen_at: string
          city: string
          created_at: string
          district: string
          id: string
          phone: string
          postal_code: string
          province: string
          recipient_name: string
          street: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          chosen_at?: string
          city: string
          created_at?: string
          district: string
          id?: string
          phone: string
          postal_code: string
          province: string
          recipient_name: string
          street: string
          user_id: string
        }
        Update: {
          chosen_at?: string
          city?: string
          created_at?: string
          district?: string
          id?: string
          phone?: string
          postal_code?: string
          province?: string
          recipient_name?: string
          street?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "addresses_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      cart_items: {
        Row: {
          created_at: string
          id: string
          is_selected: boolean
          product_id: string
          quantity: number
          size_label: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_selected?: boolean
          product_id: string
          quantity: number
          size_label?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_selected?: boolean
          product_id?: string
          quantity?: number
          size_label?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cart_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "catalog_products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cart_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cart_items_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          description: string | null
          id: number
          name: string
          slug: string
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          id?: never
          name: string
          slug: string
        }
        Update: {
          description?: string | null
          id?: never
          name?: string
          slug?: string
        }
        Relationships: []
      }
      favorites: {
        Row: {
          created_at: string
          product_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          product_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          product_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "favorites_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "favorites_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      order_items: {
        Row: {
          id: string
          order_id: string
          product_id: string
          product_name: string
          quantity: number
          size_label: string
          subtotal: number | null
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          id?: string
          order_id: string
          product_id: string
          product_name: string
          quantity: number
          size_label?: string
          subtotal?: never
          unit_price: number
        }
        Update: {
          id?: string
          order_id?: string
          product_id?: string
          product_name?: string
          quantity?: number
          size_label?: string
          subtotal?: never
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "catalog_products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          buyer_id: string
          created_at: string
          id: string
          notes: string | null
          payment_channel: string
          order_code: string
          paid_at: string | null
          payment_info: string | null
          payment_method: string
          payment_proof_path: string | null
          recipient_name: string
          recipient_phone: string
          shipping_address: string
          shipping_fee: number
          status: Database["public"]["Enums"]["order_status"]
          status_reason: string | null
          store_id: string
          total_amount: number
          tracking_number: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          buyer_id: string
          created_at?: string
          id?: string
          notes?: string | null
          payment_channel: string
          order_code: string
          paid_at?: string | null
          payment_info?: string | null
          payment_method: string
          payment_proof_path?: string | null
          recipient_name: string
          recipient_phone: string
          shipping_address: string
          shipping_fee?: number
          status?: Database["public"]["Enums"]["order_status"]
          status_reason?: string | null
          store_id: string
          total_amount: number
          tracking_number?: string | null
          updated_at?: string
        }
        Update: {
          buyer_id?: string
          created_at?: string
          id?: string
          notes?: string | null
          payment_channel?: string
          order_code?: string
          paid_at?: string | null
          payment_info?: string | null
          payment_method?: string
          payment_proof_path?: string | null
          recipient_name?: string
          recipient_phone?: string
          shipping_address?: string
          shipping_fee?: number
          status?: Database["public"]["Enums"]["order_status"]
          status_reason?: string | null
          store_id?: string
          total_amount?: number
          tracking_number?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_buyer_id_fkey"
            columns: ["buyer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "catalog_products"
            referencedColumns: ["store_id"]
          },
          {
            foreignKeyName: "orders_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      product_images: {
        Row: {
          created_at: string
          id: string
          image_path: string
          is_primary: boolean
          product_id: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          image_path: string
          is_primary?: boolean
          product_id: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          id?: string
          image_path?: string
          is_primary?: boolean
          product_id?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "product_images_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "catalog_products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_images_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_sizes: {
        Row: {
          id: string
          label: string
          product_id: string
          sort_order: number
          stock: number
        }
        ComputedFields: never
        Insert: {
          id?: string
          label: string
          product_id: string
          sort_order?: number
          stock?: number
        }
        Update: {
          id?: string
          label?: string
          product_id?: string
          sort_order?: number
          stock?: number
        }
        Relationships: [
          {
            foreignKeyName: "product_sizes_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "catalog_products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_sizes_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          blocked_reason: string | null
          care: string | null
          category_id: number
          color: string | null
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          is_blocked: boolean
          material: string | null
          motif: string | null
          name: string
          price: number
          sku: string | null
          sold_count: number
          stock: number
          store_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          blocked_reason?: string | null
          care?: string | null
          color?: string | null
          material?: string | null
          motif?: string | null
          sku?: string | null
          category_id: number
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          is_blocked?: boolean
          name: string
          price: number
          sold_count?: number
          stock?: number
          store_id: string
          updated_at?: string
        }
        Update: {
          blocked_reason?: string | null
          care?: string | null
          color?: string | null
          material?: string | null
          motif?: string | null
          sku?: string | null
          category_id?: number
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          is_blocked?: boolean
          name?: string
          price?: number
          sold_count?: number
          stock?: number
          store_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "catalog_products"
            referencedColumns: ["store_id"]
          },
          {
            foreignKeyName: "products_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          full_name: string
          id: string
          is_active: boolean
          phone: string | null
          role: Database["public"]["Enums"]["user_role"]
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          full_name: string
          id: string
          is_active?: boolean
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string
          id?: string
          is_active?: boolean
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
        }
        Relationships: []
      }
      reviews: {
        Row: {
          buyer_id: string
          comment: string | null
          created_at: string
          id: string
          is_hidden: boolean
          order_item_id: string
          product_id: string
          rating: number
        }
        ComputedFields: never
        Insert: {
          buyer_id: string
          comment?: string | null
          created_at?: string
          id?: string
          is_hidden?: boolean
          order_item_id: string
          product_id: string
          rating: number
        }
        Update: {
          buyer_id?: string
          comment?: string | null
          created_at?: string
          id?: string
          is_hidden?: boolean
          order_item_id?: string
          product_id?: string
          rating?: number
        }
        Relationships: [
          {
            foreignKeyName: "reviews_buyer_id_fkey"
            columns: ["buyer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_order_item_id_fkey"
            columns: ["order_item_id"]
            isOneToOne: true
            referencedRelation: "order_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "catalog_products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      stores: {
        Row: {
          address: string | null
          city: string
          contact_phone: string
          created_at: string
          description: string | null
          id: string
          logo_url: string | null
          name: string
          owner_id: string
          payment_info: string | null
          rating_avg: number
          rating_count: number
          reviewed_at: string | null
          reviewed_by: string | null
          shipping_fee: number
          slug: string
          status: Database["public"]["Enums"]["store_status"]
          status_reason: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          city: string
          contact_phone: string
          created_at?: string
          description?: string | null
          id?: string
          logo_url?: string | null
          name: string
          owner_id: string
          payment_info?: string | null
          rating_avg?: number
          rating_count?: number
          reviewed_at?: string | null
          reviewed_by?: string | null
          shipping_fee?: number
          slug: string
          status?: Database["public"]["Enums"]["store_status"]
          status_reason?: string | null
        }
        Update: {
          address?: string | null
          city?: string
          contact_phone?: string
          created_at?: string
          description?: string | null
          id?: string
          logo_url?: string | null
          name?: string
          owner_id?: string
          payment_info?: string | null
          rating_avg?: number
          rating_count?: number
          reviewed_at?: string | null
          reviewed_by?: string | null
          shipping_fee?: number
          slug?: string
          status?: Database["public"]["Enums"]["store_status"]
          status_reason?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "stores_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stores_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      catalog_products: {
        Row: {
          care: string | null
          category_name: string | null
          category_slug: string | null
          city: string | null
          color: string | null
          created_at: string | null
          description: string | null
          id: string | null
          image_path: string | null
          kind: string | null
          material: string | null
          motif: string | null
          name: string | null
          price: number | null
          rating_avg: number | null
          rating_count: number | null
          ready_sizes: string[] | null
          search_text: string | null
          sku: string | null
          sold_out: boolean | null
          sold_count: number | null
          stock: number | null
          store_id: string | null
          store_name: string | null
          store_slug: string | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      add_to_cart: {
        Args: { p_product_id: string; p_quantity?: number; p_size_label?: string }
        Returns: number
      }
      buyer_cancel_order: { Args: { p_order_id: string }; Returns: undefined }
      catalog_filter_options: {
        Args: { p_category?: string }
        Returns: Json
      }
      change_cart_size: {
        Args: { p_item_id: string; p_size_label: string }
        Returns: undefined
      }
      checkout: {
        Args: {
          p_expected_total?: number
          p_notes?: string
          p_payment_channel: string
          p_recipient_name: string
          p_recipient_phone: string
          p_shipping_address: string
        }
        Returns: {
          order_code: string
          order_id: string
          store_id: string
          total_amount: number
        }[]
      }
      confirm_received: { Args: { p_order_id: string }; Returns: undefined }
      get_store_private: {
        Args: { p_store_id: string }
        Returns: {
          payment_info: string
          reviewed_at: string
          reviewed_by: string
          status_reason: string
        }[]
      }
      moderate_product: {
        Args: { p_blocked: boolean; p_product_id: string; p_reason?: string }
        Returns: undefined
      }
      moderate_store: {
        Args: {
          p_decision: Database["public"]["Enums"]["store_status"]
          p_reason?: string
          p_store_id: string
        }
        Returns: undefined
      }
      save_product: {
        Args: {
          p_care?: string
          p_category_id: number
          p_color?: string
          p_description: string
          p_image_paths: string[]
          p_material?: string
          p_motif?: string
          p_name: string
          p_price: number
          p_product_id?: string
          p_sizes?: Json
          p_sku?: string
          p_stock: number
        }
        Returns: string
      }
      seller_update_order: {
        Args: {
          p_action: string
          p_order_id: string
          p_reason?: string
          p_tracking_number?: string
        }
        Returns: undefined
      }
      set_user_active: {
        Args: { p_active: boolean; p_user_id: string }
        Returns: undefined
      }
      store_sales_summary: {
        Args: { p_from: string; p_store_id: string; p_to: string }
        Returns: {
          order_count: number
          status: Database["public"]["Enums"]["order_status"]
          total_sales: number
        }[]
      }
      submit_payment_proof: {
        Args: { p_order_id: string; p_path: string }
        Returns: undefined
      }
      submit_store: {
        Args: {
          p_address?: string
          p_city: string
          p_contact_phone: string
          p_description?: string
          p_logo_url?: string
          p_name: string
          p_payment_info: string
          p_shipping_fee?: number
        }
        Returns: string
      }
    }
    Enums: {
      order_status:
        | "menunggu_pembayaran"
        | "menunggu_konfirmasi"
        | "diproses"
        | "dikirim"
        | "selesai"
        | "dibatalkan"
      store_status: "menunggu_verifikasi" | "aktif" | "ditolak" | "ditangguhkan"
      user_role: "buyer" | "seller" | "admin"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      order_status: [
        "menunggu_pembayaran",
        "menunggu_konfirmasi",
        "diproses",
        "dikirim",
        "selesai",
        "dibatalkan",
      ],
      store_status: ["menunggu_verifikasi", "aktif", "ditolak", "ditangguhkan"],
      user_role: ["buyer", "seller", "admin"],
    },
  },
} as const
