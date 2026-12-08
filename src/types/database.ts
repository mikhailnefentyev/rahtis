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
    PostgrestVersion: "14.15"
  }
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      company_closure_requests: {
        Row: {
          id: string
          company_id: string
          status: string
          last_day: string | null
          reason: string | null
          requested_at: string
          requested_by: string | null
          handled_at: string | null
          handled_by: string | null
          operator_note: string | null
        }
        Insert: {
          id?: string
          company_id: string
          status?: string
          last_day?: string | null
          reason?: string | null
          requested_at?: string
          requested_by?: string | null
          handled_at?: string | null
          handled_by?: string | null
          operator_note?: string | null
        }
        Update: {
          id?: string
          company_id?: string
          status?: string
          last_day?: string | null
          reason?: string | null
          requested_at?: string
          requested_by?: string | null
          handled_at?: string | null
          handled_by?: string | null
          operator_note?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "company_closure_requests_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      reconciliation_months: {
        Row: {
          month: string
          reminded_at: string | null
          reminders: number
          reconciled_at: string | null
          reconciled_by: string | null
          note: string | null
        }
        Insert: {
          month: string
          reminded_at?: string | null
          reminders?: number
          reconciled_at?: string | null
          reconciled_by?: string | null
          note?: string | null
        }
        Update: {
          month?: string
          reminded_at?: string | null
          reminders?: number
          reconciled_at?: string | null
          reconciled_by?: string | null
          note?: string | null
        }
        Relationships: []
      }
      subscription_credit_notes: {
        Row: {
          id: string
          number: string
          fee_id: string
          company_id: string
          invoice_id: string | null
          issued_on: string
          net_cents: number
          vat_bps: number
          gross_cents: number
          months: number | null
          reason: string
          file_path: string | null
          refunded_on: string | null
          refunded_by: string | null
          created_at: string
          created_by: string | null
        }
        Insert: {
          id?: string
          number: string
          fee_id: string
          company_id: string
          invoice_id?: string | null
          issued_on?: string
          net_cents: number
          vat_bps: number
          gross_cents: number
          months?: number | null
          reason: string
          file_path?: string | null
          refunded_on?: string | null
          refunded_by?: string | null
          created_at?: string
          created_by?: string | null
        }
        Update: {
          id?: string
          number?: string
          fee_id?: string
          company_id?: string
          invoice_id?: string | null
          issued_on?: string
          net_cents?: number
          vat_bps?: number
          gross_cents?: number
          months?: number | null
          reason?: string
          file_path?: string | null
          refunded_on?: string | null
          refunded_by?: string | null
          created_at?: string
          created_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "subscription_credit_notes_fee_id_fkey"
            columns: ["fee_id"]
            isOneToOne: false
            referencedRelation: "carrier_subscription_fees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscription_credit_notes_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscription_credit_notes_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      accounting_integration_requests: {
        Row: {
          id: string
          company_id: string
          program: string
          program_other: string | null
          scopes: string[]
          contact_name: string
          contact_email: string
          comment: string | null
          status: string
          operator_note: string | null
          created_by: string | null
          created_at: string
          updated_at: string
          status_changed_at: string | null
          status_changed_by: string | null
        }
        Insert: {
          id?: string
          company_id: string
          program: string
          program_other?: string | null
          scopes: string[]
          contact_name: string
          contact_email: string
          comment?: string | null
          status?: string
          operator_note?: string | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
          status_changed_at?: string | null
          status_changed_by?: string | null
        }
        Update: {
          id?: string
          company_id?: string
          program?: string
          program_other?: string | null
          scopes?: string[]
          contact_name?: string
          contact_email?: string
          comment?: string | null
          status?: string
          operator_note?: string | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
          status_changed_at?: string | null
          status_changed_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "accounting_integration_requests_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      country_waitlist: {
        Row: {
          id: string
          country: string
          company_name: string
          contact_name: string | null
          email: string
          phone: string | null
          role: string
          vehicles: number | null
          comment: string | null
          partner_code: string | null
          locale: string
          consent_at: string
          created_at: string
          updated_at: string
          notified_at: string | null
          status: string
          status_changed_at: string | null
        }
        Insert: {
          id?: string
          country: string
          company_name: string
          contact_name?: string | null
          email: string
          phone?: string | null
          role: string
          vehicles?: number | null
          comment?: string | null
          partner_code?: string | null
          locale: string
          consent_at: string
          created_at?: string
          updated_at?: string
          notified_at?: string | null
          status?: string
          status_changed_at?: string | null
        }
        Update: {
          id?: string
          country?: string
          company_name?: string
          contact_name?: string | null
          email?: string
          phone?: string | null
          role?: string
          vehicles?: number | null
          comment?: string | null
          partner_code?: string | null
          locale?: string
          consent_at?: string
          created_at?: string
          updated_at?: string
          notified_at?: string | null
          status?: string
          status_changed_at?: string | null
        }
        Relationships: []
      }
      allowance_rates: {
        Row: {
          country: string
          currency: string
          day_cents: number
          hotel_limit_cents: number | null
          rule_set_id: string
        }
        Insert: {
          country: string
          currency: string
          day_cents: number
          hotel_limit_cents?: number | null
          rule_set_id: string
        }
        Update: {
          country?: string
          currency?: string
          day_cents?: number
          hotel_limit_cents?: number | null
          rule_set_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "allowance_rates_rule_set_id_fkey"
            columns: ["rule_set_id"]
            isOneToOne: false
            referencedRelation: "allowance_rule_sets"
            referencedColumns: ["id"]
          },
        ]
      }
      allowance_rule_sets: {
        Row: {
          based_on: string | null
          company_id: string | null
          country: string
          created_at: string
          created_by: string | null
          currency: string
          id: string
          legality: string
          name: string
          params: Json
          rule: string
          source_note: string | null
          template_code: string | null
          updated_at: string
          valid_from: string
        }
        Insert: {
          based_on?: string | null
          company_id?: string | null
          country: string
          created_at?: string
          created_by?: string | null
          currency: string
          id?: string
          legality?: string
          name: string
          params?: Json
          rule: string
          source_note?: string | null
          template_code?: string | null
          updated_at?: string
          valid_from?: string
        }
        Update: {
          based_on?: string | null
          company_id?: string | null
          country?: string
          created_at?: string
          created_by?: string | null
          currency?: string
          id?: string
          legality?: string
          name?: string
          params?: Json
          rule?: string
          source_note?: string | null
          template_code?: string | null
          updated_at?: string
          valid_from?: string
        }
        Relationships: [
          {
            foreignKeyName: "allowance_rule_sets_based_on_fkey"
            columns: ["based_on"]
            isOneToOne: false
            referencedRelation: "allowance_rule_sets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "allowance_rule_sets_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      api_idempotency: {
        Row: {
          created_at: string
          http_status: number | null
          idem_key: string
          key_id: string
          request_hash: string
          response: Json | null
          status: string
        }
        Insert: {
          created_at?: string
          http_status?: number | null
          idem_key: string
          key_id: string
          request_hash: string
          response?: Json | null
          status?: string
        }
        Update: {
          created_at?: string
          http_status?: number | null
          idem_key?: string
          key_id?: string
          request_hash?: string
          response?: Json | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "api_idempotency_key_id_fkey"
            columns: ["key_id"]
            isOneToOne: false
            referencedRelation: "api_keys"
            referencedColumns: ["id"]
          },
        ]
      }
      api_keys: {
        Row: {
          company_id: string
          created_at: string
          created_by: string | null
          id: string
          key_hash: string
          last_used_at: string | null
          name: string
          prefix: string
          revoked_at: string | null
          revoked_by: string | null
          scope: Database["public"]["Enums"]["api_scope"]
        }
        Insert: {
          company_id: string
          created_at?: string
          created_by?: string | null
          id?: string
          key_hash: string
          last_used_at?: string | null
          name: string
          prefix: string
          revoked_at?: string | null
          revoked_by?: string | null
          scope?: Database["public"]["Enums"]["api_scope"]
        }
        Update: {
          company_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          key_hash?: string
          last_used_at?: string | null
          name?: string
          prefix?: string
          revoked_at?: string | null
          revoked_by?: string | null
          scope?: Database["public"]["Enums"]["api_scope"]
        }
        Relationships: [
          {
            foreignKeyName: "api_keys_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      api_requests: {
        Row: {
          created_at: string
          duration_ms: number
          id: number
          key_id: string
          method: string
          path: string
          status: number
        }
        Insert: {
          created_at?: string
          duration_ms: number
          id?: never
          key_id: string
          method: string
          path: string
          status: number
        }
        Update: {
          created_at?: string
          duration_ms?: number
          id?: never
          key_id?: string
          method?: string
          path?: string
          status?: number
        }
        Relationships: [
          {
            foreignKeyName: "api_requests_key_id_fkey"
            columns: ["key_id"]
            isOneToOne: false
            referencedRelation: "api_keys"
            referencedColumns: ["id"]
          },
        ]
      }
      api_webhook_deliveries: {
        Row: {
          attempts: number
          created_at: string
          delivered_at: string | null
          event: string
          id: string
          last_error: string | null
          last_status: number | null
          next_attempt_at: string
          payload: Json
          status: string
          webhook_id: string
        }
        Insert: {
          attempts?: number
          created_at?: string
          delivered_at?: string | null
          event: string
          id?: string
          last_error?: string | null
          last_status?: number | null
          next_attempt_at?: string
          payload: Json
          status?: string
          webhook_id: string
        }
        Update: {
          attempts?: number
          created_at?: string
          delivered_at?: string | null
          event?: string
          id?: string
          last_error?: string | null
          last_status?: number | null
          next_attempt_at?: string
          payload?: Json
          status?: string
          webhook_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "api_webhook_deliveries_webhook_id_fkey"
            columns: ["webhook_id"]
            isOneToOne: false
            referencedRelation: "api_webhooks"
            referencedColumns: ["id"]
          },
        ]
      }
      api_webhooks: {
        Row: {
          company_id: string
          created_at: string
          created_by: string | null
          disabled_at: string | null
          events: string[]
          failures: number
          id: string
          secret: string
          url: string
        }
        Insert: {
          company_id: string
          created_at?: string
          created_by?: string | null
          disabled_at?: string | null
          events: string[]
          failures?: number
          id?: string
          secret: string
          url: string
        }
        Update: {
          company_id?: string
          created_at?: string
          created_by?: string | null
          disabled_at?: string | null
          events?: string[]
          failures?: number
          id?: string
          secret?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "api_webhooks_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_log: {
        Row: {
          action: string
          actor_email: string | null
          actor_id: string | null
          at: string
          detail: Json
          id: number
          subject: string
        }
        Insert: {
          action: string
          actor_email?: string | null
          actor_id?: string | null
          at?: string
          detail?: Json
          id?: never
          subject: string
        }
        Update: {
          action?: string
          actor_email?: string | null
          actor_id?: string | null
          at?: string
          detail?: Json
          id?: never
          subject?: string
        }
        Relationships: []
      }
      capacity_offers: {
        Row: {
          auto: boolean
          available_from: string
          available_to: string
          body: string | null
          closed_at: string | null
          company_id: string
          computed_kg: number | null
          computed_ldm: number | null
          created_at: string
          created_by: string | null
          driver_report_id: string | null
          free_kg: number | null
          free_ldm: number | null
          free_pallets: number | null
          from_city: string
          from_country: string | null
          from_lat: number | null
          from_lon: number | null
          id: string
          order_id: string | null
          published_at: string | null
          status: string
          to_city: string
          to_country: string | null
          to_lat: number | null
          to_lon: number | null
          trip_order_ids: string[]
          until_stop_id: string | null
          updated_at: string
          vehicle_class: Database["public"]["Enums"]["vehicle_class"] | null
          vehicle_id: string
        }
        Insert: {
          auto?: boolean
          available_from: string
          available_to: string
          body?: string | null
          closed_at?: string | null
          company_id: string
          computed_kg?: number | null
          computed_ldm?: number | null
          created_at?: string
          created_by?: string | null
          driver_report_id?: string | null
          free_kg?: number | null
          free_ldm?: number | null
          free_pallets?: number | null
          from_city: string
          from_country?: string | null
          from_lat?: number | null
          from_lon?: number | null
          id?: string
          order_id?: string | null
          published_at?: string | null
          status?: string
          to_city: string
          to_country?: string | null
          to_lat?: number | null
          to_lon?: number | null
          trip_order_ids?: string[]
          until_stop_id?: string | null
          updated_at?: string
          vehicle_class?: Database["public"]["Enums"]["vehicle_class"] | null
          vehicle_id: string
        }
        Update: {
          auto?: boolean
          available_from?: string
          available_to?: string
          body?: string | null
          closed_at?: string | null
          company_id?: string
          computed_kg?: number | null
          computed_ldm?: number | null
          created_at?: string
          created_by?: string | null
          driver_report_id?: string | null
          free_kg?: number | null
          free_ldm?: number | null
          free_pallets?: number | null
          from_city?: string
          from_country?: string | null
          from_lat?: number | null
          from_lon?: number | null
          id?: string
          order_id?: string | null
          published_at?: string | null
          status?: string
          to_city?: string
          to_country?: string | null
          to_lat?: number | null
          to_lon?: number | null
          trip_order_ids?: string[]
          until_stop_id?: string | null
          updated_at?: string
          vehicle_class?: Database["public"]["Enums"]["vehicle_class"] | null
          vehicle_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "capacity_offers_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "capacity_offers_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "capacity_offers_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      capacity_publish_history: {
        Row: {
          changed_at: string
          changed_by: string | null
          company_id: string
          id: number
          new_mode: string | null
          old_mode: string | null
          plate: string | null
          vehicle_id: string | null
        }
        Insert: {
          changed_at?: string
          changed_by?: string | null
          company_id: string
          id?: never
          new_mode?: string | null
          old_mode?: string | null
          plate?: string | null
          vehicle_id?: string | null
        }
        Update: {
          changed_at?: string
          changed_by?: string | null
          company_id?: string
          id?: never
          new_mode?: string | null
          old_mode?: string | null
          plate?: string | null
          vehicle_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "capacity_publish_history_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      capacity_publish_settings: {
        Row: {
          changed_at: string
          changed_by: string | null
          company_id: string
          id: string
          mode: string
          vehicle_id: string | null
        }
        Insert: {
          changed_at?: string
          changed_by?: string | null
          company_id: string
          id?: string
          mode?: string
          vehicle_id?: string | null
        }
        Update: {
          changed_at?: string
          changed_by?: string | null
          company_id?: string
          id?: string
          mode?: string
          vehicle_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "capacity_publish_settings_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "capacity_publish_settings_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      capacity_requests: {
        Row: {
          carrier_company_id: string
          created_at: string
          created_by: string | null
          created_order_id: string | null
          currency: string
          date_from: string
          date_to: string
          decided_at: string | null
          decided_by: string | null
          decline_reason: string | null
          description: string | null
          from_city: string
          from_country: string | null
          from_lat: number | null
          from_lon: number | null
          id: string
          ldm: number | null
          offer_id: string
          order_id: string | null
          pallets: number | null
          price_cents: number
          shipper_company_id: string
          status: string
          to_city: string
          to_country: string | null
          to_lat: number | null
          to_lon: number | null
          weight_kg: number | null
        }
        Insert: {
          carrier_company_id: string
          created_at?: string
          created_by?: string | null
          created_order_id?: string | null
          currency: string
          date_from: string
          date_to: string
          decided_at?: string | null
          decided_by?: string | null
          decline_reason?: string | null
          description?: string | null
          from_city: string
          from_country?: string | null
          from_lat?: number | null
          from_lon?: number | null
          id?: string
          ldm?: number | null
          offer_id: string
          order_id?: string | null
          pallets?: number | null
          price_cents: number
          shipper_company_id: string
          status?: string
          to_city: string
          to_country?: string | null
          to_lat?: number | null
          to_lon?: number | null
          weight_kg?: number | null
        }
        Update: {
          carrier_company_id?: string
          created_at?: string
          created_by?: string | null
          created_order_id?: string | null
          currency?: string
          date_from?: string
          date_to?: string
          decided_at?: string | null
          decided_by?: string | null
          decline_reason?: string | null
          description?: string | null
          from_city?: string
          from_country?: string | null
          from_lat?: number | null
          from_lon?: number | null
          id?: string
          ldm?: number | null
          offer_id?: string
          order_id?: string | null
          pallets?: number | null
          price_cents?: number
          shipper_company_id?: string
          status?: string
          to_city?: string
          to_country?: string | null
          to_lat?: number | null
          to_lon?: number | null
          weight_kg?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "capacity_requests_carrier_company_id_fkey"
            columns: ["carrier_company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "capacity_requests_created_order_id_fkey"
            columns: ["created_order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "capacity_requests_offer_id_fkey"
            columns: ["offer_id"]
            isOneToOne: false
            referencedRelation: "capacity_offers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "capacity_requests_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "capacity_requests_shipper_company_id_fkey"
            columns: ["shipper_company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      carrier_annual_plans: {
        Row: {
          cancelled_at: string | null
          company_id: string
          created_at: string
          created_by: string | null
          ends_on: string
          fee_id: string | null
          id: string
          starts_on: string
          vehicles: number
        }
        Insert: {
          cancelled_at?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          ends_on: string
          fee_id?: string | null
          id?: string
          starts_on: string
          vehicles: number
        }
        Update: {
          cancelled_at?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          ends_on?: string
          fee_id?: string | null
          id?: string
          starts_on?: string
          vehicles?: number
        }
        Relationships: [
          {
            foreignKeyName: "carrier_annual_plans_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "carrier_annual_plans_fee_id_fkey"
            columns: ["fee_id"]
            isOneToOne: false
            referencedRelation: "carrier_subscription_fees"
            referencedColumns: ["id"]
          },
        ]
      }
      carrier_fee_deductions: {
        Row: {
          amount_cents: number
          created_at: string
          fee_id: string
          id: string
          period_start: string
        }
        Insert: {
          amount_cents: number
          created_at?: string
          fee_id: string
          id?: string
          period_start: string
        }
        Update: {
          amount_cents?: number
          created_at?: string
          fee_id?: string
          id?: string
          period_start?: string
        }
        Relationships: [
          {
            foreignKeyName: "carrier_fee_deductions_fee_id_fkey"
            columns: ["fee_id"]
            isOneToOne: false
            referencedRelation: "carrier_subscription_fees"
            referencedColumns: ["id"]
          },
        ]
      }
      carrier_invoices: {
        Row: {
          kind: string
          customer_company_id: string | null
          collection_hint_at: string | null
          company_id: string
          created_at: string
          currency: string
          customer: Json
          due_on: string
          file_path: string | null
          id: string
          issued_on: string
          job_id: string | null
          lines: Json
          net_cents: number
          number: string
          paid_at: string | null
          paid_marked_by: string | null
          period_from: string
          period_to: string
          reference: string
          reminder_1_at: string | null
          reminder_2_at: string | null
          seller: Json
          sent_at: string | null
          sent_to: string | null
          total_cents: number
          vat_bps: number
          vat_cents: number
        }
        Insert: {
          kind?: string
          customer_company_id?: string | null
          collection_hint_at?: string | null
          company_id: string
          created_at?: string
          currency: string
          customer: Json
          due_on: string
          file_path?: string | null
          id?: string
          issued_on: string
          job_id?: string | null
          lines: Json
          net_cents: number
          number: string
          paid_at?: string | null
          paid_marked_by?: string | null
          period_from: string
          period_to: string
          reference: string
          reminder_1_at?: string | null
          reminder_2_at?: string | null
          seller: Json
          sent_at?: string | null
          sent_to?: string | null
          total_cents: number
          vat_bps: number
          vat_cents: number
        }
        Update: {
          kind?: string
          customer_company_id?: string | null
          collection_hint_at?: string | null
          company_id?: string
          created_at?: string
          currency?: string
          customer?: Json
          due_on?: string
          file_path?: string | null
          id?: string
          issued_on?: string
          job_id?: string | null
          lines?: Json
          net_cents?: number
          number?: string
          paid_at?: string | null
          paid_marked_by?: string | null
          period_from?: string
          period_to?: string
          reference?: string
          reminder_1_at?: string | null
          reminder_2_at?: string | null
          seller?: Json
          sent_at?: string | null
          sent_to?: string | null
          total_cents?: number
          vat_bps?: number
          vat_cents?: number
        }
        Relationships: [
          {
            foreignKeyName: "carrier_invoices_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "carrier_invoices_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "site_jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      carrier_shipper_links: {
        Row: {
          carrier_company_id: string
          created_at: string
          decided_at: string | null
          decided_by: string | null
          origin: string
          shipper_company_id: string
          status: Database["public"]["Enums"]["link_status"]
        }
        Insert: {
          carrier_company_id: string
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          origin?: string
          shipper_company_id: string
          status?: Database["public"]["Enums"]["link_status"]
        }
        Update: {
          carrier_company_id?: string
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          origin?: string
          shipper_company_id?: string
          status?: Database["public"]["Enums"]["link_status"]
        }
        Relationships: [
          {
            foreignKeyName: "carrier_shipper_links_carrier_company_id_fkey"
            columns: ["carrier_company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "carrier_shipper_links_shipper_company_id_fkey"
            columns: ["shipper_company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      carrier_subscription_fees: {
        Row: {
          active_vehicles: number
          carrier_company_id: string
          created_at: string
          gross_cents: number
          id: string
          invoice_id: string | null
          kind: string
          month: string
          net_cents: number
          paid_at: string | null
          unit_cents: number
          vat_bps: number
        }
        Insert: {
          active_vehicles: number
          carrier_company_id: string
          created_at?: string
          gross_cents: number
          id?: string
          invoice_id?: string | null
          kind?: string
          month: string
          net_cents: number
          paid_at?: string | null
          unit_cents: number
          vat_bps: number
        }
        Update: {
          active_vehicles?: number
          carrier_company_id?: string
          created_at?: string
          gross_cents?: number
          id?: string
          invoice_id?: string | null
          kind?: string
          month?: string
          net_cents?: number
          paid_at?: string | null
          unit_cents?: number
          vat_bps?: number
        }
        Relationships: [
          {
            foreignKeyName: "carrier_subscription_fees_carrier_company_id_fkey"
            columns: ["carrier_company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "carrier_subscription_fees_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      claim_attachments: {
        Row: {
          author_role: Database["public"]["Enums"]["party_role"]
          claim_id: string
          created_at: string
          file_name: string
          id: string
          mime_type: string
          size_bytes: number
          storage_path: string
          uploaded_by: string | null
        }
        Insert: {
          author_role: Database["public"]["Enums"]["party_role"]
          claim_id: string
          created_at?: string
          file_name: string
          id?: string
          mime_type: string
          size_bytes: number
          storage_path: string
          uploaded_by?: string | null
        }
        Update: {
          author_role?: Database["public"]["Enums"]["party_role"]
          claim_id?: string
          created_at?: string
          file_name?: string
          id?: string
          mime_type?: string
          size_bytes?: number
          storage_path?: string
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "claim_attachments_claim_id_fkey"
            columns: ["claim_id"]
            isOneToOne: false
            referencedRelation: "claims"
            referencedColumns: ["id"]
          },
        ]
      }
      claim_events: {
        Row: {
          attachment_id: string | null
          author_id: string | null
          author_role: Database["public"]["Enums"]["party_role"]
          body: string | null
          claim_id: string
          created_at: string
          id: number
          kind: Database["public"]["Enums"]["claim_event_kind"]
          status_from: Database["public"]["Enums"]["claim_status"] | null
          status_to: Database["public"]["Enums"]["claim_status"] | null
        }
        Insert: {
          attachment_id?: string | null
          author_id?: string | null
          author_role: Database["public"]["Enums"]["party_role"]
          body?: string | null
          claim_id: string
          created_at?: string
          id?: never
          kind: Database["public"]["Enums"]["claim_event_kind"]
          status_from?: Database["public"]["Enums"]["claim_status"] | null
          status_to?: Database["public"]["Enums"]["claim_status"] | null
        }
        Update: {
          attachment_id?: string | null
          author_id?: string | null
          author_role?: Database["public"]["Enums"]["party_role"]
          body?: string | null
          claim_id?: string
          created_at?: string
          id?: never
          kind?: Database["public"]["Enums"]["claim_event_kind"]
          status_from?: Database["public"]["Enums"]["claim_status"] | null
          status_to?: Database["public"]["Enums"]["claim_status"] | null
        }
        Relationships: [
          {
            foreignKeyName: "claim_events_attachment_id_fkey"
            columns: ["attachment_id"]
            isOneToOne: false
            referencedRelation: "claim_attachments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "claim_events_claim_id_fkey"
            columns: ["claim_id"]
            isOneToOne: false
            referencedRelation: "claims"
            referencedColumns: ["id"]
          },
        ]
      }
      claims: {
        Row: {
          against_company_id: string
          amount_cents: number | null
          created_at: string
          description: string
          filed_by: string | null
          filed_by_company_id: string
          filed_by_role: Database["public"]["Enums"]["party_role"]
          id: string
          kind: Database["public"]["Enums"]["claim_kind"]
          mirrored_at: string | null
          mirrored_to: string | null
          order_id: string
          ref: string
          resolution: string | null
          resolved_at: string | null
          resolved_by: string | null
          status: Database["public"]["Enums"]["claim_status"]
          stop_id: string | null
          updated_at: string
        }
        Insert: {
          against_company_id: string
          amount_cents?: number | null
          created_at?: string
          description: string
          filed_by?: string | null
          filed_by_company_id: string
          filed_by_role: Database["public"]["Enums"]["party_role"]
          id?: string
          kind: Database["public"]["Enums"]["claim_kind"]
          mirrored_at?: string | null
          mirrored_to?: string | null
          order_id: string
          ref: string
          resolution?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          status?: Database["public"]["Enums"]["claim_status"]
          stop_id?: string | null
          updated_at?: string
        }
        Update: {
          against_company_id?: string
          amount_cents?: number | null
          created_at?: string
          description?: string
          filed_by?: string | null
          filed_by_company_id?: string
          filed_by_role?: Database["public"]["Enums"]["party_role"]
          id?: string
          kind?: Database["public"]["Enums"]["claim_kind"]
          mirrored_at?: string | null
          mirrored_to?: string | null
          order_id?: string
          ref?: string
          resolution?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          status?: Database["public"]["Enums"]["claim_status"]
          stop_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "claims_against_company_id_fkey"
            columns: ["against_company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "claims_filed_by_company_id_fkey"
            columns: ["filed_by_company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "claims_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "claims_stop_id_fkey"
            columns: ["stop_id"]
            isOneToOne: false
            referencedRelation: "order_stops"
            referencedColumns: ["id"]
          },
        ]
      }
      companies: {
        Row: {
          weekly_invoicing: boolean
          weekly_invoicing_from: string | null
          notify_new_orders_email: boolean
          also_carrier: boolean
          also_shipper: boolean
          dual_role_since: string | null
          partner_attributed_at: string | null
          partner_code: string | null
          partner_id: string | null
          auto_invoice: boolean
          activated_at: string | null
          approved_at: string | null
          bic: string | null
          billing_city: string | null
          billing_country: string | null
          billing_email: string | null
          billing_postal_code: string | null
          billing_reference: string | null
          billing_street: string | null
          business_id: string
          client_of: string | null
          contact_email: string
          country: string
          created_at: string
          currency: string
          einvoice_operator: string | null
          einvoice_ovt: string | null
          freeze_reason: string | null
          frozen_at: string | null
          frozen_by: string | null
          iban: string | null
          id: string
          is_test: boolean
          kind: Database["public"]["Enums"]["party_role"]
          language: string
          legal_city: string | null
          legal_country: string | null
          legal_name: string | null
          legal_postal_code: string | null
          legal_street: string | null
          name: string
          partnership: Database["public"]["Enums"]["partnership_mode"] | null
          pending_partnership:
            | Database["public"]["Enums"]["partnership_mode"]
            | null
          pending_partnership_from: string | null
          registry_check: Json | null
          rejected_at: string | null
          rejection_reason: string | null
          shipper_role: Database["public"]["Enums"]["shipper_role"]
          status: Database["public"]["Enums"]["company_status"]
          subscription_fees_from: string | null
          updated_at: string
          vat_number: string | null
          vat_payer: boolean
          waste_registrations: Json
        }
        Insert: {
          weekly_invoicing?: boolean
          weekly_invoicing_from?: string | null
          notify_new_orders_email?: boolean
          also_carrier?: boolean
          also_shipper?: boolean
          dual_role_since?: string | null
          partner_attributed_at?: string | null
          partner_code?: string | null
          partner_id?: string | null
          auto_invoice?: boolean
          activated_at?: string | null
          approved_at?: string | null
          bic?: string | null
          billing_city?: string | null
          billing_country?: string | null
          billing_email?: string | null
          billing_postal_code?: string | null
          billing_reference?: string | null
          billing_street?: string | null
          business_id: string
          client_of?: string | null
          contact_email: string
          country?: string
          created_at?: string
          currency?: string
          einvoice_operator?: string | null
          einvoice_ovt?: string | null
          freeze_reason?: string | null
          frozen_at?: string | null
          frozen_by?: string | null
          iban?: string | null
          id?: string
          is_test?: boolean
          kind: Database["public"]["Enums"]["party_role"]
          language?: string
          legal_city?: string | null
          legal_country?: string | null
          legal_name?: string | null
          legal_postal_code?: string | null
          legal_street?: string | null
          name: string
          partnership?: Database["public"]["Enums"]["partnership_mode"] | null
          pending_partnership?:
            | Database["public"]["Enums"]["partnership_mode"]
            | null
          pending_partnership_from?: string | null
          registry_check?: Json | null
          rejected_at?: string | null
          rejection_reason?: string | null
          shipper_role?: Database["public"]["Enums"]["shipper_role"]
          status?: Database["public"]["Enums"]["company_status"]
          subscription_fees_from?: string | null
          updated_at?: string
          vat_number?: string | null
          vat_payer?: boolean
          waste_registrations?: Json
        }
        Update: {
          weekly_invoicing?: boolean
          weekly_invoicing_from?: string | null
          notify_new_orders_email?: boolean
          also_carrier?: boolean
          also_shipper?: boolean
          dual_role_since?: string | null
          partner_attributed_at?: string | null
          partner_code?: string | null
          partner_id?: string | null
          auto_invoice?: boolean
          activated_at?: string | null
          approved_at?: string | null
          bic?: string | null
          billing_city?: string | null
          billing_country?: string | null
          billing_email?: string | null
          billing_postal_code?: string | null
          billing_reference?: string | null
          billing_street?: string | null
          business_id?: string
          client_of?: string | null
          contact_email?: string
          country?: string
          created_at?: string
          currency?: string
          einvoice_operator?: string | null
          einvoice_ovt?: string | null
          freeze_reason?: string | null
          frozen_at?: string | null
          frozen_by?: string | null
          iban?: string | null
          id?: string
          is_test?: boolean
          kind?: Database["public"]["Enums"]["party_role"]
          language?: string
          legal_city?: string | null
          legal_country?: string | null
          legal_name?: string | null
          legal_postal_code?: string | null
          legal_street?: string | null
          name?: string
          partnership?: Database["public"]["Enums"]["partnership_mode"] | null
          pending_partnership?:
            | Database["public"]["Enums"]["partnership_mode"]
            | null
          pending_partnership_from?: string | null
          registry_check?: Json | null
          rejected_at?: string | null
          rejection_reason?: string | null
          shipper_role?: Database["public"]["Enums"]["shipper_role"]
          status?: Database["public"]["Enums"]["company_status"]
          subscription_fees_from?: string | null
          updated_at?: string
          vat_number?: string | null
          vat_payer?: boolean
          waste_registrations?: Json
        }
        Relationships: [
          {
            foreignKeyName: "companies_client_of_fkey"
            columns: ["client_of"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_attributions: {
        Row: {
          changed_at: string
          changed_by: string | null
          company_id: string
          id: number
          note: string | null
          partner_id: string | null
          previous_partner_id: string | null
          source: string
        }
        Insert: {
          changed_at?: string
          changed_by?: string | null
          company_id: string
          id?: never
          note?: string | null
          partner_id?: string | null
          previous_partner_id?: string | null
          source: string
        }
        Update: {
          changed_at?: string
          changed_by?: string | null
          company_id?: string
          id?: never
          note?: string | null
          partner_id?: string | null
          previous_partner_id?: string | null
          source?: string
        }
        Relationships: []
      }
      partner_company_terms: {
        Row: {
          commission_bps: number
          commission_months: number
          company_id: string
          partner_id: string
          set_at: string
        }
        Insert: {
          commission_bps: number
          commission_months: number
          company_id: string
          partner_id: string
          set_at?: string
        }
        Update: {
          commission_bps?: number
          commission_months?: number
          company_id?: string
          partner_id?: string
          set_at?: string
        }
        Relationships: []
      }
      partner_members: {
        Row: {
          email: string
          invited_at: string
          invited_by: string | null
          partner_id: string
          user_id: string
        }
        Insert: {
          email: string
          invited_at?: string
          invited_by?: string | null
          partner_id: string
          user_id: string
        }
        Update: {
          email?: string
          invited_at?: string
          invited_by?: string | null
          partner_id?: string
          user_id?: string
        }
        Relationships: []
      }
      partner_payouts: {
        Row: {
          amount_cents: number
          created_at: string
          created_by: string | null
          id: string
          note: string | null
          paid_on: string
          partner_id: string
          partner_invoice_number: string
        }
        Insert: {
          amount_cents: number
          created_at?: string
          created_by?: string | null
          id?: string
          note?: string | null
          paid_on: string
          partner_id: string
          partner_invoice_number: string
        }
        Update: {
          amount_cents?: number
          created_at?: string
          created_by?: string | null
          id?: string
          note?: string | null
          paid_on?: string
          partner_id?: string
          partner_invoice_number?: string
        }
        Relationships: []
      }
      partner_activities: {
        Row: {
          channel: string
          contact_person: string | null
          created_at: string
          created_by: string | null
          fleet_size: number | null
          happened_on: string
          id: string
          kind: string
          next_step: string | null
          next_step_on: string | null
          notes: string | null
          outcome: string
          partner_id: string
          prospect_country: string | null
          prospect_name: string
          updated_at: string
        }
        Insert: {
          channel: string
          contact_person?: string | null
          created_at?: string
          created_by?: string | null
          fleet_size?: number | null
          happened_on: string
          id?: string
          kind: string
          next_step?: string | null
          next_step_on?: string | null
          notes?: string | null
          outcome: string
          partner_id: string
          prospect_country?: string | null
          prospect_name: string
          updated_at?: string
        }
        Update: {
          channel?: string
          contact_person?: string | null
          created_at?: string
          created_by?: string | null
          fleet_size?: number | null
          happened_on?: string
          id?: string
          kind?: string
          next_step?: string | null
          next_step_on?: string | null
          notes?: string | null
          outcome?: string
          partner_id?: string
          prospect_country?: string | null
          prospect_name?: string
          updated_at?: string
        }
        Relationships: []
      }
      partner_applications: {
        Row: {
          parent_code: string | null
          about: string
          business_id: string | null
          contact_name: string
          country: string
          created_at: string
          email: string
          id: string
          invoicing_service: string | null
          kind: string
          legal_name: string
          locale: string
          markets: string
          offer: string
          partner_id: string | null
          phone: string | null
          review_note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          vat_number: string | null
          website: string | null
        }
        Insert: {
          parent_code?: string | null
          about: string
          business_id?: string | null
          contact_name: string
          country: string
          created_at?: string
          email: string
          id?: string
          invoicing_service?: string | null
          kind: string
          legal_name: string
          locale?: string
          markets: string
          offer: string
          partner_id?: string | null
          phone?: string | null
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          vat_number?: string | null
          website?: string | null
        }
        Update: {
          parent_code?: string | null
          about?: string
          business_id?: string | null
          contact_name?: string
          country?: string
          created_at?: string
          email?: string
          id?: string
          invoicing_service?: string | null
          kind?: string
          legal_name?: string
          locale?: string
          markets?: string
          offer?: string
          partner_id?: string | null
          phone?: string | null
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          vat_number?: string | null
          website?: string | null
        }
        Relationships: []
      }
      partners: {
        Row: {
          parent_partner_id: string | null
          override_bps: number
          active: boolean
          billing_email: string
          application_id: string | null
          business_id: string | null
          contact_name: string | null
          code: string
          commission_bps: number
          commission_months: number
          contract_end: string | null
          contract_start: string | null
          country: string
          created_at: string
          created_by: string | null
          id: string
          invoicing_service: string | null
          kind: string
          legal_name: string
          notes: string | null
          phone: string | null
          target_companies: number | null
          target_meetings: number | null
          target_offers: number | null
          target_vehicles: number | null
          updated_at: string
          vat_number: string | null
        }
        Insert: {
          parent_partner_id?: string | null
          override_bps?: number
          active?: boolean
          billing_email: string
          application_id?: string | null
          business_id?: string | null
          contact_name?: string | null
          code: string
          commission_bps?: number
          commission_months?: number
          contract_end?: string | null
          contract_start?: string | null
          country: string
          created_at?: string
          created_by?: string | null
          id?: string
          invoicing_service?: string | null
          kind?: string
          legal_name: string
          notes?: string | null
          phone?: string | null
          target_companies?: number | null
          target_meetings?: number | null
          target_offers?: number | null
          target_vehicles?: number | null
          updated_at?: string
          vat_number?: string | null
        }
        Update: {
          parent_partner_id?: string | null
          override_bps?: number
          active?: boolean
          billing_email?: string
          application_id?: string | null
          business_id?: string | null
          contact_name?: string | null
          code?: string
          commission_bps?: number
          commission_months?: number
          contract_end?: string | null
          contract_start?: string | null
          country?: string
          created_at?: string
          created_by?: string | null
          id?: string
          invoicing_service?: string | null
          kind?: string
          legal_name?: string
          notes?: string | null
          phone?: string | null
          target_companies?: number | null
          target_meetings?: number | null
          target_offers?: number | null
          target_vehicles?: number | null
          updated_at?: string
          vat_number?: string | null
        }
        Relationships: []
      }
      company_role_changes: {
        Row: {
          changed_at: string
          changed_by: string | null
          company_id: string
          enabled: boolean
          id: number
          note: string
          role: Database["public"]["Enums"]["party_role"]
        }
        Insert: {
          changed_at?: string
          changed_by?: string | null
          company_id: string
          enabled: boolean
          id?: never
          note: string
          role: Database["public"]["Enums"]["party_role"]
        }
        Update: {
          changed_at?: string
          changed_by?: string | null
          company_id?: string
          enabled?: boolean
          id?: never
          note?: string
          role?: Database["public"]["Enums"]["party_role"]
        }
        Relationships: [
          {
            foreignKeyName: "company_role_changes_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      company_documents: {
        Row: {
          cmr_covered: boolean | null
          company_id: string
          file_name: string
          id: string
          insurer: string | null
          is_current: boolean
          issued_on: string | null
          kind: Database["public"]["Enums"]["document_kind"]
          limit_currency: string | null
          limit_event_cents: number | null
          limit_year_cents: number | null
          mime_type: string
          policy_number: string | null
          review_note: string | null
          review_status: string
          reviewed_at: string | null
          reviewed_by: string | null
          size_bytes: number
          storage_path: string
          terms: string | null
          territory: string | null
          uploaded_at: string
          uploaded_by: string | null
          valid_until: string | null
        }
        Insert: {
          cmr_covered?: boolean | null
          company_id: string
          file_name: string
          id?: string
          insurer?: string | null
          is_current?: boolean
          issued_on?: string | null
          kind: Database["public"]["Enums"]["document_kind"]
          limit_currency?: string | null
          limit_event_cents?: number | null
          limit_year_cents?: number | null
          mime_type: string
          policy_number?: string | null
          review_note?: string | null
          review_status?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          size_bytes: number
          storage_path: string
          terms?: string | null
          territory?: string | null
          uploaded_at?: string
          uploaded_by?: string | null
          valid_until?: string | null
        }
        Update: {
          cmr_covered?: boolean | null
          company_id?: string
          file_name?: string
          id?: string
          insurer?: string | null
          is_current?: boolean
          issued_on?: string | null
          kind?: Database["public"]["Enums"]["document_kind"]
          limit_currency?: string | null
          limit_event_cents?: number | null
          limit_year_cents?: number | null
          mime_type?: string
          policy_number?: string | null
          review_note?: string | null
          review_status?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          size_bytes?: number
          storage_path?: string
          terms?: string | null
          territory?: string | null
          uploaded_at?: string
          uploaded_by?: string | null
          valid_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "company_documents_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      company_economics: {
        Row: {
          company_id: string
          employer_cost_bps: number
          updated_at: string
        }
        Insert: {
          company_id: string
          employer_cost_bps?: number
          updated_at?: string
        }
        Update: {
          company_id?: string
          employer_cost_bps?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_economics_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: true
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      company_events: {
        Row: {
          actor_id: string | null
          company_id: string
          created_at: string
          from_status: Database["public"]["Enums"]["company_status"] | null
          id: number
          note: string | null
          to_status: Database["public"]["Enums"]["company_status"]
        }
        Insert: {
          actor_id?: string | null
          company_id: string
          created_at?: string
          from_status?: Database["public"]["Enums"]["company_status"] | null
          id?: never
          note?: string | null
          to_status: Database["public"]["Enums"]["company_status"]
        }
        Update: {
          actor_id?: string | null
          company_id?: string
          created_at?: string
          from_status?: Database["public"]["Enums"]["company_status"] | null
          id?: never
          note?: string | null
          to_status?: Database["public"]["Enums"]["company_status"]
        }
        Relationships: [
          {
            foreignKeyName: "company_events_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      company_sensitive_changes: {
        Row: {
          changed_at: string
          changed_by: string | null
          company_id: string
          field: string
          id: number
          new_value: string | null
          notified_at: string | null
          notify_old_email: string | null
          old_value: string | null
        }
        Insert: {
          changed_at?: string
          changed_by?: string | null
          company_id: string
          field: string
          id?: never
          new_value?: string | null
          notified_at?: string | null
          notify_old_email?: string | null
          old_value?: string | null
        }
        Update: {
          changed_at?: string
          changed_by?: string | null
          company_id?: string
          field?: string
          id?: never
          new_value?: string | null
          notified_at?: string | null
          notify_old_email?: string | null
          old_value?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "company_sensitive_changes_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          audience: Database["public"]["Enums"]["chat_audience"]
          channel: Database["public"]["Enums"]["chat_channel"]
          company_id: string | null
          created_at: string
          created_by: string | null
          dispatch_token: string | null
          driver_id: string | null
          external_ref: string | null
          id: string
          last_message_at: string
          pending_since: string | null
          status: string
          subject: string | null
        }
        Insert: {
          audience: Database["public"]["Enums"]["chat_audience"]
          channel?: Database["public"]["Enums"]["chat_channel"]
          company_id?: string | null
          created_at?: string
          created_by?: string | null
          dispatch_token?: string | null
          driver_id?: string | null
          external_ref?: string | null
          id?: string
          last_message_at?: string
          pending_since?: string | null
          status?: string
          subject?: string | null
        }
        Update: {
          audience?: Database["public"]["Enums"]["chat_audience"]
          channel?: Database["public"]["Enums"]["chat_channel"]
          company_id?: string | null
          created_at?: string
          created_by?: string | null
          dispatch_token?: string | null
          driver_id?: string | null
          external_ref?: string | null
          id?: string
          last_message_at?: string
          pending_since?: string | null
          status?: string
          subject?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "conversations_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      direct_payment_reports: {
        Row: {
          carrier_company_id: string
          days_late: number | null
          id: string
          note: string | null
          order_id: string
          prefilled: boolean
          removed_at: string | null
          removed_by: string | null
          removed_note: string | null
          reported_at: string
          reported_by: string | null
          shipper_company_id: string
          status: string
          updated_at: string
        }
        Insert: {
          carrier_company_id: string
          days_late?: number | null
          id?: string
          note?: string | null
          order_id: string
          prefilled?: boolean
          removed_at?: string | null
          removed_by?: string | null
          removed_note?: string | null
          reported_at?: string
          reported_by?: string | null
          shipper_company_id: string
          status: string
          updated_at?: string
        }
        Update: {
          carrier_company_id?: string
          days_late?: number | null
          id?: string
          note?: string | null
          order_id?: string
          prefilled?: boolean
          removed_at?: string | null
          removed_by?: string | null
          removed_note?: string | null
          reported_at?: string
          reported_by?: string | null
          shipper_company_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "direct_payment_reports_carrier_company_id_fkey"
            columns: ["carrier_company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "direct_payment_reports_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "direct_payment_reports_shipper_company_id_fkey"
            columns: ["shipper_company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      driver_app_events: {
        Row: {
          driver_id: string
          id: string
          kind: string
          pressed_at: string | null
          received_at: string
        }
        Insert: {
          driver_id: string
          id: string
          kind: string
          pressed_at?: string | null
          received_at?: string
        }
        Update: {
          driver_id?: string
          id?: string
          kind?: string
          pressed_at?: string | null
          received_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "driver_app_events_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
        ]
      }
      driver_space_reports: {
        Row: {
          capacity_pallets: number | null
          company_id: string
          driver_id: string | null
          event_id: string
          free_pallets: number
          id: string
          order_id: string
          photo_path: string | null
          received_at: string
          reported_at: string
          sealed: boolean
          stackable: boolean
          stop_id: string | null
          trailer_id: string | null
          vehicle_id: string
        }
        Insert: {
          capacity_pallets?: number | null
          company_id: string
          driver_id?: string | null
          event_id: string
          free_pallets: number
          id?: string
          order_id: string
          photo_path?: string | null
          received_at?: string
          reported_at: string
          sealed?: boolean
          stackable?: boolean
          stop_id?: string | null
          trailer_id?: string | null
          vehicle_id: string
        }
        Update: {
          capacity_pallets?: number | null
          company_id?: string
          driver_id?: string | null
          event_id?: string
          free_pallets?: number
          id?: string
          order_id?: string
          photo_path?: string | null
          received_at?: string
          reported_at?: string
          sealed?: boolean
          stackable?: boolean
          stop_id?: string | null
          trailer_id?: string | null
          vehicle_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "driver_space_reports_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "driver_space_reports_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "driver_space_reports_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "driver_space_reports_stop_id_fkey"
            columns: ["stop_id"]
            isOneToOne: false
            referencedRelation: "order_stops"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "driver_space_reports_trailer_id_fkey"
            columns: ["trailer_id"]
            isOneToOne: false
            referencedRelation: "trailers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "driver_space_reports_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      driver_breaks: {
        Row: {
          client_event_id: string | null
          created_at: string
          ended_at: string | null
          id: string
          shift_id: string
          started_at: string
        }
        Insert: {
          client_event_id?: string | null
          created_at?: string
          ended_at?: string | null
          id?: string
          shift_id: string
          started_at: string
        }
        Update: {
          client_event_id?: string | null
          created_at?: string
          ended_at?: string | null
          id?: string
          shift_id?: string
          started_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "driver_breaks_shift_id_fkey"
            columns: ["shift_id"]
            isOneToOne: false
            referencedRelation: "driver_shifts"
            referencedColumns: ["id"]
          },
        ]
      }
      driver_certificate_reminders: {
        Row: {
          certificate_id: string
          expires_at: string
          sent_at: string
          stage: string
        }
        Insert: {
          certificate_id: string
          expires_at: string
          sent_at?: string
          stage: string
        }
        Update: {
          certificate_id?: string
          expires_at?: string
          sent_at?: string
          stage?: string
        }
        Relationships: [
          {
            foreignKeyName: "driver_certificate_reminders_certificate_id_fkey"
            columns: ["certificate_id"]
            isOneToOne: false
            referencedRelation: "driver_certificates"
            referencedColumns: ["id"]
          },
        ]
      }
      driver_certificates: {
        Row: {
          created_at: string
          document_url: string | null
          driver_id: string
          expires_at: string
          id: string
          issued_at: string | null
          type: Database["public"]["Enums"]["driver_certificate_type"]
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          created_at?: string
          document_url?: string | null
          driver_id: string
          expires_at: string
          id?: string
          issued_at?: string | null
          type: Database["public"]["Enums"]["driver_certificate_type"]
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          created_at?: string
          document_url?: string | null
          driver_id?: string
          expires_at?: string
          id?: string
          issued_at?: string | null
          type?: Database["public"]["Enums"]["driver_certificate_type"]
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "driver_certificates_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
        ]
      }
      driver_day_facts: {
        Row: {
          country: string | null
          day: string
          driver_id: string
          meals: string | null
          night: string | null
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          country?: string | null
          day: string
          driver_id: string
          meals?: string | null
          night?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          country?: string | null
          day?: string
          driver_id?: string
          meals?: string | null
          night?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "driver_day_facts_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
        ]
      }
      driver_invites: {
        Row: {
          code_hash: string | null
          created_at: string
          created_by: string | null
          driver_id: string
          expires_at: string
          id: string
          reusable: boolean
          token_hash: string
          used_at: string | null
        }
        Insert: {
          code_hash?: string | null
          created_at?: string
          created_by?: string | null
          driver_id: string
          expires_at: string
          id?: string
          reusable?: boolean
          token_hash: string
          used_at?: string | null
        }
        Update: {
          code_hash?: string | null
          created_at?: string
          created_by?: string | null
          driver_id?: string
          expires_at?: string
          id?: string
          reusable?: boolean
          token_hash?: string
          used_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "driver_invites_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
        ]
      }
      driver_notifications: {
        Row: {
          code: string
          created_at: string
          driver_id: string
          id: number
          order_id: string | null
          params: Json
          read_at: string | null
        }
        Insert: {
          code: string
          created_at?: string
          driver_id: string
          id?: never
          order_id?: string | null
          params?: Json
          read_at?: string | null
        }
        Update: {
          code?: string
          created_at?: string
          driver_id?: string
          id?: never
          order_id?: string | null
          params?: Json
          read_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "driver_notifications_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "driver_notifications_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      driver_pay_profiles: {
        Row: {
          agreed_country_day_cents: Json | null
          agreed_day_basis: string | null
          agreed_day_cents: number | null
          agreed_home_day_cents: number | null
          agreed_monthly_cents: number | null
          agreed_trip_cents: number | null
          allowance_rule_set_id: string | null
          bonus_per_km_cents: number | null
          bonus_trip_bps: number | null
          created_at: string
          created_by: string | null
          currency: string
          driver_id: string
          hourly_cents: number | null
          id: string
          model: Database["public"]["Enums"]["pay_model"]
          per_km_cents: number | null
          tes_experience_since: string | null
          tes_grade: string | null
          tes_rule_set_id: string | null
          third_country_driver: boolean
          trip_bps: number | null
          valid_from: string
        }
        Insert: {
          agreed_country_day_cents?: Json | null
          agreed_day_basis?: string | null
          agreed_day_cents?: number | null
          agreed_home_day_cents?: number | null
          agreed_monthly_cents?: number | null
          agreed_trip_cents?: number | null
          allowance_rule_set_id?: string | null
          bonus_per_km_cents?: number | null
          bonus_trip_bps?: number | null
          created_at?: string
          created_by?: string | null
          currency: string
          driver_id: string
          hourly_cents?: number | null
          id?: string
          model: Database["public"]["Enums"]["pay_model"]
          per_km_cents?: number | null
          tes_experience_since?: string | null
          tes_grade?: string | null
          tes_rule_set_id?: string | null
          third_country_driver?: boolean
          trip_bps?: number | null
          valid_from: string
        }
        Update: {
          agreed_country_day_cents?: Json | null
          agreed_day_basis?: string | null
          agreed_day_cents?: number | null
          agreed_home_day_cents?: number | null
          agreed_monthly_cents?: number | null
          agreed_trip_cents?: number | null
          allowance_rule_set_id?: string | null
          bonus_per_km_cents?: number | null
          bonus_trip_bps?: number | null
          created_at?: string
          created_by?: string | null
          currency?: string
          driver_id?: string
          hourly_cents?: number | null
          id?: string
          model?: Database["public"]["Enums"]["pay_model"]
          per_km_cents?: number | null
          tes_experience_since?: string | null
          tes_grade?: string | null
          tes_rule_set_id?: string | null
          third_country_driver?: boolean
          trip_bps?: number | null
          valid_from?: string
        }
        Relationships: [
          {
            foreignKeyName: "driver_pay_profiles_allowance_rule_set_id_fkey"
            columns: ["allowance_rule_set_id"]
            isOneToOne: false
            referencedRelation: "allowance_rule_sets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "driver_pay_profiles_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "driver_pay_profiles_tes_rule_set_id_fkey"
            columns: ["tes_rule_set_id"]
            isOneToOne: false
            referencedRelation: "tes_rule_sets"
            referencedColumns: ["id"]
          },
        ]
      }
      driver_place_suggestions: {
        Row: {
          company_id: string | null
          created_at: string
          driver_id: string
          duplicate_of: string | null
          id: string
          kind: string
          lat: number
          lon: number
          operator_note: string | null
          payload: Json
          photo_path: string | null
          place_id: string | null
          published_place_id: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          updated_at: string
        }
        Insert: {
          company_id?: string | null
          created_at?: string
          driver_id: string
          duplicate_of?: string | null
          id?: string
          kind: string
          lat: number
          lon: number
          operator_note?: string | null
          payload?: Json
          photo_path?: string | null
          place_id?: string | null
          published_place_id?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          company_id?: string | null
          created_at?: string
          driver_id?: string
          duplicate_of?: string | null
          id?: string
          kind?: string
          lat?: number
          lon?: number
          operator_note?: string | null
          payload?: Json
          photo_path?: string | null
          place_id?: string | null
          published_place_id?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      driver_places: {
        Row: {
          address: string | null
          adr: string | null
          approx: boolean
          booking_url: string | null
          charge_kw: number | null
          connectors: string[]
          country: string
          details: Json
          free: boolean
          fuels: string[]
          hours_en: string | null
          hours_fi: string | null
          id: string
          kinds: string[]
          lat: number
          lon: number
          name_en: string
          name_fi: string
          network: string | null
          paid: boolean
          phone: string | null
          provider: string | null
          sauna: boolean
          secured: boolean
          source: string
          truck_bays: number | null
          updated_at: string
          warning: boolean
          website: string | null
        }
        Insert: {
          address?: string | null
          adr?: string | null
          approx?: boolean
          booking_url?: string | null
          charge_kw?: number | null
          connectors?: string[]
          country: string
          details?: Json
          free?: boolean
          fuels?: string[]
          hours_en?: string | null
          hours_fi?: string | null
          id: string
          kinds: string[]
          lat: number
          lon: number
          name_en: string
          name_fi: string
          network?: string | null
          paid?: boolean
          phone?: string | null
          provider?: string | null
          sauna?: boolean
          secured?: boolean
          source?: string
          truck_bays?: number | null
          updated_at?: string
          warning?: boolean
          website?: string | null
        }
        Update: {
          address?: string | null
          adr?: string | null
          approx?: boolean
          booking_url?: string | null
          charge_kw?: number | null
          connectors?: string[]
          country?: string
          details?: Json
          free?: boolean
          fuels?: string[]
          hours_en?: string | null
          hours_fi?: string | null
          id?: string
          kinds?: string[]
          lat?: number
          lon?: number
          name_en?: string
          name_fi?: string
          network?: string | null
          paid?: boolean
          phone?: string | null
          provider?: string | null
          sauna?: boolean
          secured?: boolean
          source?: string
          truck_bays?: number | null
          updated_at?: string
          warning?: boolean
          website?: string | null
        }
        Relationships: []
      }
      driver_messages: {
        Row: {
          author_name: string | null
          author_role: string
          author_user_id: string | null
          body: string
          broadcast: boolean
          company_id: string
          created_at: string
          driver_id: string
          id: number
          quick_code: string | null
          read_at: string | null
          source_lang: string | null
          translations: Json
        }
        Insert: {
          author_name?: string | null
          author_role: string
          author_user_id?: string | null
          body: string
          broadcast?: boolean
          company_id: string
          created_at?: string
          driver_id: string
          id?: never
          quick_code?: string | null
          read_at?: string | null
          source_lang?: string | null
          translations?: Json
        }
        Update: {
          author_name?: string | null
          author_role?: string
          author_user_id?: string | null
          body?: string
          broadcast?: boolean
          company_id?: string
          created_at?: string
          driver_id?: string
          id?: never
          quick_code?: string | null
          read_at?: string | null
          source_lang?: string | null
          translations?: Json
        }
        Relationships: [
          {
            foreignKeyName: "driver_messages_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "driver_messages_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
        ]
      }
      driver_native_push_tokens: {
        Row: {
          created_at: string
          driver_id: string
          id: string
          last_sent_at: string | null
          locale: string
          platform: string
          token: string
        }
        Insert: {
          created_at?: string
          driver_id: string
          id?: string
          last_sent_at?: string | null
          locale?: string
          platform: string
          token: string
        }
        Update: {
          created_at?: string
          driver_id?: string
          id?: string
          last_sent_at?: string | null
          locale?: string
          platform?: string
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "driver_native_push_tokens_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
        ]
      }
      driver_push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          driver_id: string
          endpoint: string
          id: string
          last_sent_at: string | null
          locale: string
          p256dh: string
        }
        Insert: {
          auth: string
          created_at?: string
          driver_id: string
          endpoint: string
          id?: string
          last_sent_at?: string | null
          locale?: string
          p256dh: string
        }
        Update: {
          auth?: string
          created_at?: string
          driver_id?: string
          endpoint?: string
          id?: string
          last_sent_at?: string | null
          locale?: string
          p256dh?: string
        }
        Relationships: [
          {
            foreignKeyName: "driver_push_subscriptions_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
        ]
      }
      driver_shift_log: {
        Row: {
          action: string
          actor_id: string | null
          after: Json | null
          before: Json | null
          created_at: string
          driver_id: string
          id: number
          shift_id: string
        }
        Insert: {
          action: string
          actor_id?: string | null
          after?: Json | null
          before?: Json | null
          created_at?: string
          driver_id: string
          id?: never
          shift_id: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          after?: Json | null
          before?: Json | null
          created_at?: string
          driver_id?: string
          id?: never
          shift_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "driver_shift_log_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
        ]
      }
      driver_shifts: {
        Row: {
          client_event_id: string | null
          created_at: string
          created_by: string | null
          driver_id: string
          end_lat: number | null
          end_lon: number | null
          ended_at: string | null
          id: string
          note: string | null
          odometer_end: number | null
          odometer_start: number | null
          source: Database["public"]["Enums"]["shift_source"]
          start_lat: number | null
          start_lon: number | null
          started_at: string
          updated_at: string
          vehicle_id: string | null
        }
        Insert: {
          client_event_id?: string | null
          created_at?: string
          created_by?: string | null
          driver_id: string
          end_lat?: number | null
          end_lon?: number | null
          ended_at?: string | null
          id?: string
          note?: string | null
          odometer_end?: number | null
          odometer_start?: number | null
          source?: Database["public"]["Enums"]["shift_source"]
          start_lat?: number | null
          start_lon?: number | null
          started_at: string
          updated_at?: string
          vehicle_id?: string | null
        }
        Update: {
          client_event_id?: string | null
          created_at?: string
          created_by?: string | null
          driver_id?: string
          end_lat?: number | null
          end_lon?: number | null
          ended_at?: string | null
          id?: string
          note?: string | null
          odometer_end?: number | null
          odometer_start?: number | null
          source?: Database["public"]["Enums"]["shift_source"]
          start_lat?: number | null
          start_lon?: number | null
          started_at?: string
          updated_at?: string
          vehicle_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "driver_shifts_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "driver_shifts_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      driver_incidents: {
        Row: {
          can_drive: boolean | null
          company_id: string
          created_at: string
          description: string
          driver_id: string | null
          event_id: string | null
          handled_at: string | null
          handled_by: string | null
          handled_note: string | null
          id: string
          injuries: boolean
          kind: string
          lat: number | null
          lon: number | null
          occurred_at: string
          order_id: string | null
          other_party: Json | null
          photos: string[]
          place: string | null
          police: boolean
          vehicle_id: string | null
          witnesses: string | null
        }
        Insert: {
          can_drive?: boolean | null
          company_id: string
          created_at?: string
          description: string
          driver_id?: string | null
          event_id?: string | null
          handled_at?: string | null
          handled_by?: string | null
          handled_note?: string | null
          id?: string
          injuries?: boolean
          kind: string
          lat?: number | null
          lon?: number | null
          occurred_at: string
          order_id?: string | null
          other_party?: Json | null
          photos?: string[]
          place?: string | null
          police?: boolean
          vehicle_id?: string | null
          witnesses?: string | null
        }
        Update: {
          can_drive?: boolean | null
          company_id?: string
          created_at?: string
          description?: string
          driver_id?: string | null
          event_id?: string | null
          handled_at?: string | null
          handled_by?: string | null
          handled_note?: string | null
          id?: string
          injuries?: boolean
          kind?: string
          lat?: number | null
          lon?: number | null
          occurred_at?: string
          order_id?: string | null
          other_party?: Json | null
          photos?: string[]
          place?: string | null
          police?: boolean
          vehicle_id?: string | null
          witnesses?: string | null
        }
        Relationships: []
      }
      driver_expenses: {
        Row: {
          amount_cents: number
          category: string
          company_id: string
          cost_id: string | null
          country: string | null
          created_at: string
          currency: string
          driver_id: string | null
          event_id: string | null
          id: string
          note: string | null
          paid_by: string
          receipt_path: string | null
          reimbursed_at: string | null
          reimbursed_by: string | null
          spent_at: string
          vat_cents: number | null
          vehicle_id: string | null
          vendor: string | null
        }
        Insert: {
          amount_cents?: number
          category?: string
          company_id?: string
          cost_id?: string | null
          country?: string | null
          created_at?: string
          currency?: string
          driver_id?: string | null
          event_id?: string | null
          id?: string
          note?: string | null
          paid_by?: string
          receipt_path?: string | null
          reimbursed_at?: string | null
          reimbursed_by?: string | null
          spent_at?: string
          vat_cents?: number | null
          vehicle_id?: string | null
          vendor?: string | null
        }
        Update: {
          amount_cents?: number
          category?: string
          company_id?: string
          cost_id?: string | null
          country?: string | null
          created_at?: string
          currency?: string
          driver_id?: string | null
          event_id?: string | null
          id?: string
          note?: string | null
          paid_by?: string
          receipt_path?: string | null
          reimbursed_at?: string | null
          reimbursed_by?: string | null
          spent_at?: string
          vat_cents?: number | null
          vehicle_id?: string | null
          vendor?: string | null
        }
        Relationships: []
      }
      drivers: {
        Row: {
          app_language: string | null
          archived_at: string | null
          auth_user_id: string | null
          company_id: string
          company_kind: Database["public"]["Enums"]["party_role"]
          created_at: string
          email: string | null
          full_name: string
          id: string
          languages: string[]
          needs_review: boolean
          phone: string
          status: Database["public"]["Enums"]["driver_status"]
          updated_at: string
        }
        Insert: {
          app_language?: string | null
          archived_at?: string | null
          auth_user_id?: string | null
          company_id: string
          company_kind?: Database["public"]["Enums"]["party_role"]
          created_at?: string
          email?: string | null
          full_name: string
          id?: string
          languages?: string[]
          needs_review?: boolean
          phone: string
          status?: Database["public"]["Enums"]["driver_status"]
          updated_at?: string
        }
        Update: {
          app_language?: string | null
          archived_at?: string | null
          auth_user_id?: string | null
          company_id?: string
          company_kind?: Database["public"]["Enums"]["party_role"]
          created_at?: string
          email?: string | null
          full_name?: string
          id?: string
          languages?: string[]
          needs_review?: boolean
          phone?: string
          status?: Database["public"]["Enums"]["driver_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "drivers_company_fk"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      email_outbox: {
        Row: {
          attachments: Json
          attempts: number
          body_html: string | null
          body_text: string
          company_id: string | null
          created_at: string
          error: string | null
          from_email: string
          id: number
          locale: string
          provider: string
          provider_message_id: string | null
          reply_to: string | null
          sent_at: string | null
          status: Database["public"]["Enums"]["email_status"]
          subject: string
          template: string
          to_email: string
          to_name: string | null
        }
        Insert: {
          attachments?: Json
          attempts?: number
          body_html?: string | null
          body_text: string
          company_id?: string | null
          created_at?: string
          error?: string | null
          from_email: string
          id?: never
          locale?: string
          provider: string
          provider_message_id?: string | null
          reply_to?: string | null
          sent_at?: string | null
          status?: Database["public"]["Enums"]["email_status"]
          subject: string
          template: string
          to_email: string
          to_name?: string | null
        }
        Update: {
          attachments?: Json
          attempts?: number
          body_html?: string | null
          body_text?: string
          company_id?: string | null
          created_at?: string
          error?: string | null
          from_email?: string
          id?: never
          locale?: string
          provider?: string
          provider_message_id?: string | null
          reply_to?: string | null
          sent_at?: string | null
          status?: Database["public"]["Enums"]["email_status"]
          subject?: string
          template?: string
          to_email?: string
          to_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "email_outbox_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      exchange_connections: {
        Row: {
          company_id: string
          connected_at: string | null
          created_at: string
          external_account: string | null
          provider: string
          requested_by: string | null
          status: string
          updated_at: string
        }
        Insert: {
          company_id: string
          connected_at?: string | null
          created_at?: string
          external_account?: string | null
          provider: string
          requested_by?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          company_id?: string
          connected_at?: string | null
          created_at?: string
          external_account?: string | null
          provider?: string
          requested_by?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "exchange_connections_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      carrier_document_reminders: {
        Row: {
          company_id: string
          kind: Database["public"]["Enums"]["document_kind"]
          sent_at: string
          stage: number
          valid_until: string
        }
        Insert: {
          company_id: string
          kind: Database["public"]["Enums"]["document_kind"]
          sent_at?: string
          stage: number
          valid_until: string
        }
        Update: {
          company_id?: string
          kind?: Database["public"]["Enums"]["document_kind"]
          sent_at?: string
          stage?: number
          valid_until?: string
        }
        Relationships: [
          {
            foreignKeyName: "carrier_document_reminders_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      forwarder_reminders: {
        Row: {
          company_id: string
          sent_at: string
          stage: number
          valid_until: string
        }
        Insert: {
          company_id: string
          sent_at?: string
          stage: number
          valid_until: string
        }
        Update: {
          company_id?: string
          sent_at?: string
          stage?: number
          valid_until?: string
        }
        Relationships: [
          {
            foreignKeyName: "forwarder_reminders_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      freight_invoices: {
        Row: {
          amount_cents: number
          carrier_company_id: string
          collection_hint_at: string | null
          created_at: string
          created_by: string | null
          currency: string
          due_on: string
          id: string
          issued_on: string
          number: string
          order_id: string
          paid_at: string | null
          paid_confirmed_at: string | null
          paid_marked_by: string | null
          paid_marked_side: string | null
          reminder_1_at: string | null
          reminder_2_at: string | null
          send_to: string
          shipper_company_id: string
          updated_at: string
        }
        Insert: {
          amount_cents: number
          carrier_company_id: string
          collection_hint_at?: string | null
          created_at?: string
          created_by?: string | null
          currency: string
          due_on: string
          id?: string
          issued_on: string
          number: string
          order_id: string
          paid_at?: string | null
          paid_confirmed_at?: string | null
          paid_marked_by?: string | null
          paid_marked_side?: string | null
          reminder_1_at?: string | null
          reminder_2_at?: string | null
          send_to: string
          shipper_company_id: string
          updated_at?: string
        }
        Update: {
          amount_cents?: number
          carrier_company_id?: string
          collection_hint_at?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          due_on?: string
          id?: string
          issued_on?: string
          number?: string
          order_id?: string
          paid_at?: string | null
          paid_confirmed_at?: string | null
          paid_marked_by?: string | null
          paid_marked_side?: string | null
          reminder_1_at?: string | null
          reminder_2_at?: string | null
          send_to?: string
          shipper_company_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "freight_invoices_carrier_company_id_fkey"
            columns: ["carrier_company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "freight_invoices_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "freight_invoices_shipper_company_id_fkey"
            columns: ["shipper_company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      fuel_cards: {
        Row: {
          card_ref: string
          company_id: string
          updated_at: string
          vehicle_id: string
        }
        Insert: {
          card_ref: string
          company_id: string
          updated_at?: string
          vehicle_id: string
        }
        Update: {
          card_ref?: string
          company_id?: string
          updated_at?: string
          vehicle_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fuel_cards_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fuel_cards_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      fuel_entries: {
        Row: {
          amount_cents: number | null
          card_ref: string | null
          company_id: string
          created_at: string
          currency: string
          driver_id: string | null
          event_id: string | null
          filled_at: string
          full_tank: boolean
          id: string
          import_id: string | null
          odometer_km: number | null
          product: string
          qty_driver: number | null
          qty_report: number | null
          qty_telematics: number | null
          quantity: number
          receipt_path: string | null
          source: string
          station: string | null
          telematics_km: number | null
          telematics_ref: string | null
          unit: string | null
          vehicle_id: string
        }
        Insert: {
          amount_cents?: number | null
          card_ref?: string | null
          company_id: string
          created_at?: string
          currency: string
          driver_id?: string | null
          event_id?: string | null
          filled_at: string
          full_tank?: boolean
          id?: string
          import_id?: string | null
          odometer_km?: number | null
          product: string
          qty_driver?: number | null
          qty_report?: number | null
          qty_telematics?: number | null
          quantity: number
          receipt_path?: string | null
          source: string
          station?: string | null
          telematics_km?: number | null
          telematics_ref?: string | null
          unit?: string | null
          vehicle_id: string
        }
        Update: {
          amount_cents?: number | null
          card_ref?: string | null
          company_id?: string
          created_at?: string
          currency?: string
          driver_id?: string | null
          event_id?: string | null
          filled_at?: string
          full_tank?: boolean
          id?: string
          import_id?: string | null
          odometer_km?: number | null
          product?: string
          qty_driver?: number | null
          qty_report?: number | null
          qty_telematics?: number | null
          quantity?: number
          receipt_path?: string | null
          source?: string
          station?: string | null
          telematics_km?: number | null
          telematics_ref?: string | null
          unit?: string | null
          vehicle_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fuel_entries_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fuel_entries_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fuel_entries_import_id_fkey"
            columns: ["import_id"]
            isOneToOne: false
            referencedRelation: "fuel_imports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fuel_entries_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      fuel_imports: {
        Row: {
          company_id: string
          confirmed_at: string | null
          created_at: string
          created_by: string | null
          error: string | null
          file_name: string
          file_path: string
          id: string
          inserted: number | null
          merged: number | null
          rows: Json
          status: string
          supplier: string | null
        }
        Insert: {
          company_id: string
          confirmed_at?: string | null
          created_at?: string
          created_by?: string | null
          error?: string | null
          file_name: string
          file_path: string
          id?: string
          inserted?: number | null
          merged?: number | null
          rows?: Json
          status?: string
          supplier?: string | null
        }
        Update: {
          company_id?: string
          confirmed_at?: string | null
          created_at?: string
          created_by?: string | null
          error?: string | null
          file_name?: string
          file_path?: string
          id?: string
          inserted?: number | null
          merged?: number | null
          rows?: Json
          status?: string
          supplier?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fuel_imports_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      fx_rates: {
        Row: {
          currency: string
          day: string
          fetched_at: string
          per_eur: number
        }
        Insert: {
          currency: string
          day: string
          fetched_at?: string
          per_eur: number
        }
        Update: {
          currency?: string
          day?: string
          fetched_at?: string
          per_eur?: number
        }
        Relationships: []
      }
      gps_connections: {
        Row: {
          account_name: string | null
          account_ref: string | null
          api_host: string
          company_id: string
          created_at: string
          created_by: string | null
          id: string
          label: string | null
          last_error: string | null
          last_sync_at: string | null
          provider: string
          secret_id: string
          status: string
          sync_cursor: string | null
          unit_count: number
        }
        Insert: {
          account_name?: string | null
          account_ref?: string | null
          api_host: string
          company_id: string
          created_at?: string
          created_by?: string | null
          id?: string
          label?: string | null
          last_error?: string | null
          last_sync_at?: string | null
          provider?: string
          secret_id: string
          status?: string
          sync_cursor?: string | null
          unit_count?: number
        }
        Update: {
          account_name?: string | null
          account_ref?: string | null
          api_host?: string
          company_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          label?: string | null
          last_error?: string | null
          last_sync_at?: string | null
          provider?: string
          secret_id?: string
          status?: string
          sync_cursor?: string | null
          unit_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "gps_connections_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      gps_units: {
        Row: {
          address: string | null
          company_id: string
          connection_id: string
          course: number | null
          driver: string | null
          engine_hours: number | null
          external_id: string
          fuel_level_l: number | null
          fuel_level_pct: number | null
          fuel_used_l: number | null
          id: string
          ignition: boolean | null
          lat: number | null
          lon: number | null
          name: string
          odometer_km: number | null
          plate: string | null
          position_at: string | null
          speed_kmh: number | null
          state: string | null
          state_since: string | null
          tank_l: number | null
          updated_at: string
          vehicle_id: string | null
        }
        Insert: {
          address?: string | null
          company_id: string
          connection_id: string
          course?: number | null
          driver?: string | null
          engine_hours?: number | null
          external_id: string
          fuel_level_l?: number | null
          fuel_level_pct?: number | null
          fuel_used_l?: number | null
          id?: string
          ignition?: boolean | null
          lat?: number | null
          lon?: number | null
          name: string
          odometer_km?: number | null
          plate?: string | null
          position_at?: string | null
          speed_kmh?: number | null
          state?: string | null
          state_since?: string | null
          tank_l?: number | null
          updated_at?: string
          vehicle_id?: string | null
        }
        Update: {
          address?: string | null
          company_id?: string
          connection_id?: string
          course?: number | null
          driver?: string | null
          engine_hours?: number | null
          external_id?: string
          fuel_level_l?: number | null
          fuel_level_pct?: number | null
          fuel_used_l?: number | null
          id?: string
          ignition?: boolean | null
          lat?: number | null
          lon?: number | null
          name?: string
          odometer_km?: number | null
          plate?: string | null
          position_at?: string | null
          speed_kmh?: number | null
          state?: string | null
          state_since?: string | null
          tank_l?: number | null
          updated_at?: string
          vehicle_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "gps_units_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gps_units_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "gps_connections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gps_units_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      inbox_dismissals: {
        Row: {
          created_at: string
          item_key: string
          until: string
          user_id: string
        }
        Insert: {
          created_at?: string
          item_key: string
          until: string
          user_id: string
        }
        Update: {
          created_at?: string
          item_key?: string
          until?: string
          user_id?: string
        }
        Relationships: []
      }
      incidents: {
        Row: {
          fingerprint: string
          first_seen: string
          id: number
          kind: string
          last_seen: string
          message: string
          note: string | null
          path: string | null
          resolved_at: string | null
          seen_count: number
          severity: Database["public"]["Enums"]["incident_severity"]
          source: string
          sqlstate: string | null
          status: Database["public"]["Enums"]["incident_status"]
        }
        Insert: {
          fingerprint: string
          first_seen?: string
          id?: never
          kind: string
          last_seen?: string
          message: string
          note?: string | null
          path?: string | null
          resolved_at?: string | null
          seen_count?: number
          severity?: Database["public"]["Enums"]["incident_severity"]
          source: string
          sqlstate?: string | null
          status?: Database["public"]["Enums"]["incident_status"]
        }
        Update: {
          fingerprint?: string
          first_seen?: string
          id?: never
          kind?: string
          last_seen?: string
          message?: string
          note?: string | null
          path?: string | null
          resolved_at?: string | null
          seen_count?: number
          severity?: Database["public"]["Enums"]["incident_severity"]
          source?: string
          sqlstate?: string | null
          status?: Database["public"]["Enums"]["incident_status"]
        }
        Relationships: []
      }
      efti_datasets: {
        Row: {
          id: string
          order_id: string
          status: string
          gate_id: string | null
          platform_id: string | null
          uploaded_at: string | null
          delivery_uploaded_at: string | null
          last_error: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          order_id: string
          status?: string
          gate_id?: string | null
          platform_id?: string | null
          uploaded_at?: string | null
          delivery_uploaded_at?: string | null
          last_error?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          order_id?: string
          status?: string
          gate_id?: string | null
          platform_id?: string | null
          uploaded_at?: string | null
          delivery_uploaded_at?: string | null
          last_error?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      efti_follow_ups: {
        Row: {
          id: string
          dataset_id: string
          query_request_id: string | null
          requester_country: string | null
          message: string
          received_at: string
          read_at: string | null
        }
        Insert: {
          id?: string
          dataset_id: string
          query_request_id?: string | null
          requester_country?: string | null
          message: string
          received_at?: string
          read_at?: string | null
        }
        Update: {
          id?: string
          dataset_id?: string
          query_request_id?: string | null
          requester_country?: string | null
          message?: string
          received_at?: string
          read_at?: string | null
        }
        Relationships: []
      }
      efti_requests: {
        Row: {
          id: number
          dataset_id: string | null
          kind: string
          request_id: string | null
          requester_country: string | null
          subset_ids: string[] | null
          http_status: number
          created_at: string
        }
        Insert: {
          id?: number
          dataset_id?: string | null
          kind: string
          request_id?: string | null
          requester_country?: string | null
          subset_ids?: string[] | null
          http_status: number
          created_at?: string
        }
        Update: {
          id?: number
          dataset_id?: string | null
          kind?: string
          request_id?: string | null
          requester_country?: string | null
          subset_ids?: string[] | null
          http_status?: number
          created_at?: string
        }
        Relationships: []
      }
      equipment_listings: {
        Row: {
          annual_rate_bps: number
          created_at: string
          currency: string
          description: string
          down_payment_cents: number
          final_cents: number | null
          id: string
          months: number
          odometer_km: number | null
          price_cents: number
          published_at: string | null
          sale_vehicle_id: string | null
          seller_company_id: string
          status: string
          updated_at: string
          vat_bps: number
          vat_mode: string
          vehicle_id: string | null
        }
        Insert: {
          annual_rate_bps?: number
          created_at?: string
          currency?: string
          description?: string
          down_payment_cents?: number
          final_cents?: number | null
          id?: string
          months: number
          odometer_km?: number | null
          price_cents: number
          published_at?: string | null
          sale_vehicle_id?: string | null
          seller_company_id: string
          status?: string
          updated_at?: string
          vat_bps: number
          vat_mode?: string
          vehicle_id?: string | null
        }
        Update: {
          annual_rate_bps?: number
          created_at?: string
          currency?: string
          description?: string
          down_payment_cents?: number
          final_cents?: number | null
          id?: string
          months?: number
          odometer_km?: number | null
          price_cents?: number
          published_at?: string | null
          sale_vehicle_id?: string | null
          seller_company_id?: string
          status?: string
          updated_at?: string
          vat_bps?: number
          vat_mode?: string
          vehicle_id?: string | null
        }
        Relationships: []
      }
      equipment_sale_vehicles: {
        Row: {
          access: Database["public"]["Enums"]["vehicle_access"]
          approved_at: string | null
          axles: number
          company_id: string
          created_at: string
          euro_class: Database["public"]["Enums"]["euro_class"]
          id: string
          ldm: number | null
          make: string
          payload_kg: number | null
          plate: string
          rejected_at: string | null
          rejection_reason: string | null
          sold_deal_id: string | null
          submitted_at: string | null
          updated_at: string
          vehicle_class: Database["public"]["Enums"]["vehicle_class"]
        }
        Insert: {
          access?: Database["public"]["Enums"]["vehicle_access"]
          approved_at?: string | null
          axles: number
          company_id: string
          created_at?: string
          euro_class: Database["public"]["Enums"]["euro_class"]
          id?: string
          ldm?: number | null
          make: string
          payload_kg?: number | null
          plate: string
          rejected_at?: string | null
          rejection_reason?: string | null
          sold_deal_id?: string | null
          submitted_at?: string | null
          updated_at?: string
          vehicle_class: Database["public"]["Enums"]["vehicle_class"]
        }
        Update: {
          access?: Database["public"]["Enums"]["vehicle_access"]
          approved_at?: string | null
          axles?: number
          company_id?: string
          created_at?: string
          euro_class?: Database["public"]["Enums"]["euro_class"]
          id?: string
          ldm?: number | null
          make?: string
          payload_kg?: number | null
          plate?: string
          rejected_at?: string | null
          rejection_reason?: string | null
          sold_deal_id?: string | null
          submitted_at?: string | null
          updated_at?: string
          vehicle_class?: Database["public"]["Enums"]["vehicle_class"]
        }
        Relationships: [
          {
            foreignKeyName: "equipment_sale_vehicles_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      installment_default_steps: {
        Row: {
          created_at: string
          created_by: string | null
          deadline: string | null
          deal_id: string
          early: boolean
          given_on: string
          id: string
          overdue: Json
          overdue_cents: number
          step: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          deadline?: string | null
          deal_id: string
          early?: boolean
          given_on: string
          id?: string
          overdue?: Json
          overdue_cents?: number
          step: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          deadline?: string | null
          deal_id?: string
          early?: boolean
          given_on?: string
          id?: string
          overdue?: Json
          overdue_cents?: number
          step?: string
        }
        Relationships: []
      }
      installment_deals: {
        Row: {
          credit_note_started_at: string | null
          currency: string
          buyer_vehicle_id: string | null
          credit_note_id: string | null
          first_invoice_paid_at: string | null
          handed_over_at: string | null
          handover_buyer_at: string | null
          handover_buyer_notes: string | null
          handover_notes: string | null
          handover_odometer_km: number | null
          handover_seller_at: string | null
          paid_off_at: string | null
          parties_snapshot: Json | null
          vehicle_snapshot: Json
          agreed_at: string | null
          annual_rate_bps: number
          buyer_company_id: string
          cancelled_at: string | null
          cancelled_by: string | null
          contract_number: string | null
          contract_template: string | null
          contract_version: string | null
          created_at: string
          down_payment_cents: number
          final_cents: number | null
          first_due_date: string
          first_invoice_id: string | null
          handover_date: string
          id: string
          listing_id: string
          months: number
          price_cents: number
          proposed_at: string
          proposed_by: string
          seller_company_id: string
          status: string
          vat_bps: number
          vat_mode: string
          version: number
        }
        Insert: {
          credit_note_started_at?: string | null
          currency?: string
          buyer_vehicle_id?: string | null
          credit_note_id?: string | null
          first_invoice_paid_at?: string | null
          handed_over_at?: string | null
          handover_buyer_at?: string | null
          handover_buyer_notes?: string | null
          handover_notes?: string | null
          handover_odometer_km?: number | null
          handover_seller_at?: string | null
          paid_off_at?: string | null
          parties_snapshot?: Json | null
          vehicle_snapshot?: Json
          agreed_at?: string | null
          annual_rate_bps: number
          buyer_company_id: string
          cancelled_at?: string | null
          cancelled_by?: string | null
          contract_number?: string | null
          contract_template?: string | null
          contract_version?: string | null
          created_at?: string
          down_payment_cents: number
          final_cents?: number | null
          first_due_date: string
          first_invoice_id?: string | null
          handover_date: string
          id?: string
          listing_id: string
          months: number
          price_cents: number
          proposed_at?: string
          proposed_by: string
          seller_company_id: string
          status?: string
          vat_bps: number
          vat_mode: string
          version?: number
        }
        Update: {
          credit_note_started_at?: string | null
          currency?: string
          buyer_vehicle_id?: string | null
          credit_note_id?: string | null
          first_invoice_paid_at?: string | null
          handed_over_at?: string | null
          handover_buyer_at?: string | null
          handover_buyer_notes?: string | null
          handover_notes?: string | null
          handover_odometer_km?: number | null
          handover_seller_at?: string | null
          paid_off_at?: string | null
          parties_snapshot?: Json | null
          vehicle_snapshot?: Json
          agreed_at?: string | null
          annual_rate_bps?: number
          buyer_company_id?: string
          cancelled_at?: string | null
          cancelled_by?: string | null
          contract_number?: string | null
          contract_template?: string | null
          contract_version?: string | null
          created_at?: string
          down_payment_cents?: number
          final_cents?: number | null
          first_due_date?: string
          first_invoice_id?: string | null
          handover_date?: string
          id?: string
          listing_id?: string
          months?: number
          price_cents?: number
          proposed_at?: string
          proposed_by?: string
          seller_company_id?: string
          status?: string
          vat_bps?: number
          vat_mode?: string
          version?: number
        }
        Relationships: []
      }
      installment_payments: {
        Row: {
          invoicing_started_at: string | null
          created_at: string
          deal_id: string
          due_date: string
          id: string
          interest_cents: number
          invoice_id: string | null
          n: number
          paid_at: string | null
          principal_cents: number
          reminded_1_at: string | null
          reminded_7_at: string | null
          threshold_notified_at: string | null
        }
        Insert: {
          invoicing_started_at?: string | null
          created_at?: string
          deal_id: string
          due_date: string
          id?: string
          interest_cents?: number
          invoice_id?: string | null
          n: number
          paid_at?: string | null
          principal_cents: number
          reminded_1_at?: string | null
          reminded_7_at?: string | null
          threshold_notified_at?: string | null
        }
        Update: {
          invoicing_started_at?: string | null
          created_at?: string
          deal_id?: string
          due_date?: string
          id?: string
          interest_cents?: number
          invoice_id?: string | null
          n?: number
          paid_at?: string | null
          principal_cents?: number
          reminded_1_at?: string | null
          reminded_7_at?: string | null
          threshold_notified_at?: string | null
        }
        Relationships: []
      }
      invoice_agreements: {
        Row: {
          carrier_company_id: string
          shipper_company_id: string
          schedule: string
          payment_term_days: number
          proposed_schedule: string | null
          proposed_term_days: number | null
          proposed_by: string | null
          proposed_at: string | null
          agreed_at: string | null
          updated_at: string
        }
        Insert: {
          carrier_company_id: string
          shipper_company_id: string
          schedule?: string
          payment_term_days?: number
          proposed_schedule?: string | null
          proposed_term_days?: number | null
          proposed_by?: string | null
          proposed_at?: string | null
          agreed_at?: string | null
          updated_at?: string
        }
        Update: {
          carrier_company_id?: string
          shipper_company_id?: string
          schedule?: string
          payment_term_days?: number
          proposed_schedule?: string | null
          proposed_term_days?: number | null
          proposed_by?: string | null
          proposed_at?: string | null
          agreed_at?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      invoices: {
        Row: {
          company_id: string
          created_at: string
          id: string
          issued_on: string
          kind: Database["public"]["Enums"]["invoice_kind"]
          number: string
          period_start: string
        }
        Insert: {
          company_id: string
          created_at?: string
          id?: string
          issued_on?: string
          kind?: Database["public"]["Enums"]["invoice_kind"]
          number: string
          period_start: string
        }
        Update: {
          company_id?: string
          created_at?: string
          id?: string
          issued_on?: string
          kind?: Database["public"]["Enums"]["invoice_kind"]
          number?: string
          period_start?: string
        }
        Relationships: [
          {
            foreignKeyName: "invoices_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      lane_watch_hits: {
        Row: {
          company_id: string
          created_at: string
          emailed_at: string | null
          order_id: string
          watch_id: string | null
        }
        Insert: {
          company_id: string
          created_at?: string
          emailed_at?: string | null
          order_id: string
          watch_id?: string | null
        }
        Update: {
          company_id?: string
          created_at?: string
          emailed_at?: string | null
          order_id?: string
          watch_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lane_watch_hits_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lane_watch_hits_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lane_watch_hits_watch_id_fkey"
            columns: ["watch_id"]
            isOneToOne: false
            referencedRelation: "lane_watches"
            referencedColumns: ["id"]
          },
        ]
      }
      lane_watches: {
        Row: {
          active: boolean
          company_id: string
          created_at: string
          created_by: string | null
          date_from: string | null
          date_to: string | null
          from_city: string
          from_lat: number
          from_lon: number
          from_radius_km: number
          haul_kind: Database["public"]["Enums"]["haul_kind"] | null
          id: string
          notify_email: boolean
          to_city: string | null
          to_lat: number | null
          to_lon: number | null
          to_radius_km: number | null
        }
        Insert: {
          active?: boolean
          company_id: string
          created_at?: string
          created_by?: string | null
          date_from?: string | null
          date_to?: string | null
          from_city: string
          from_lat: number
          from_lon: number
          from_radius_km?: number
          haul_kind?: Database["public"]["Enums"]["haul_kind"] | null
          id?: string
          notify_email?: boolean
          to_city?: string | null
          to_lat?: number | null
          to_lon?: number | null
          to_radius_km?: number | null
        }
        Update: {
          active?: boolean
          company_id?: string
          created_at?: string
          created_by?: string | null
          date_from?: string | null
          date_to?: string | null
          from_city?: string
          from_lat?: number
          from_lon?: number
          from_radius_km?: number
          haul_kind?: Database["public"]["Enums"]["haul_kind"] | null
          id?: string
          notify_email?: boolean
          to_city?: string | null
          to_lat?: number | null
          to_lon?: number | null
          to_radius_km?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "lane_watches_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      legal_acceptances: {
        Row: {
          accepted_at: string
          accepted_by: string | null
          company_id: string
          document_id: string
          id: number
          source: string
        }
        Insert: {
          accepted_at?: string
          accepted_by?: string | null
          company_id: string
          document_id: string
          id?: never
          source?: string
        }
        Update: {
          accepted_at?: string
          accepted_by?: string | null
          company_id?: string
          document_id?: string
          id?: never
          source?: string
        }
        Relationships: [
          {
            foreignKeyName: "legal_acceptances_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "legal_acceptances_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "legal_documents"
            referencedColumns: ["id"]
          },
        ]
      }
      legal_clauses: {
        Row: {
          body: string | null
          document_id: string
          id: string
          locale: string
          number: string | null
          path: number[]
          title: string | null
        }
        Insert: {
          body?: string | null
          document_id: string
          id?: string
          locale: string
          number?: string | null
          path: number[]
          title?: string | null
        }
        Update: {
          body?: string | null
          document_id?: string
          id?: string
          locale?: string
          number?: string | null
          path?: number[]
          title?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "legal_clauses_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "legal_documents"
            referencedColumns: ["id"]
          },
        ]
      }
      legal_documents: {
        Row: {
          activated_at: string | null
          created_at: string
          effective_from: string
          id: string
          kind: Database["public"]["Enums"]["legal_kind"]
          status: Database["public"]["Enums"]["legal_status"]
          version: number
        }
        Insert: {
          activated_at?: string | null
          created_at?: string
          effective_from?: string
          id?: string
          kind: Database["public"]["Enums"]["legal_kind"]
          status?: Database["public"]["Enums"]["legal_status"]
          version: number
        }
        Update: {
          activated_at?: string | null
          created_at?: string
          effective_from?: string
          id?: string
          kind?: Database["public"]["Enums"]["legal_kind"]
          status?: Database["public"]["Enums"]["legal_status"]
          version?: number
        }
        Relationships: []
      }
      maintenance_documents: {
        Row: {
          company_id: string
          created_at: string
          file_name: string
          id: string
          kind: string
          mime_type: string
          record_id: string | null
          size_bytes: number
          storage_path: string
          title: string | null
          trailer_id: string | null
          uploaded_by: string | null
          vehicle_id: string | null
        }
        Insert: {
          company_id: string
          created_at?: string
          file_name: string
          id?: string
          kind: string
          mime_type: string
          record_id?: string | null
          size_bytes: number
          storage_path: string
          title?: string | null
          trailer_id?: string | null
          uploaded_by?: string | null
          vehicle_id?: string | null
        }
        Update: {
          company_id?: string
          created_at?: string
          file_name?: string
          id?: string
          kind?: string
          mime_type?: string
          record_id?: string | null
          size_bytes?: number
          storage_path?: string
          title?: string | null
          trailer_id?: string | null
          uploaded_by?: string | null
          vehicle_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "maintenance_documents_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "maintenance_documents_record_id_fkey"
            columns: ["record_id"]
            isOneToOne: false
            referencedRelation: "maintenance_records"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "maintenance_documents_trailer_id_fkey"
            columns: ["trailer_id"]
            isOneToOne: false
            referencedRelation: "trailers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "maintenance_documents_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      maintenance_items: {
        Row: {
          company_id: string
          created_at: string
          id: string
          interval_km: number | null
          interval_months: number | null
          kind: string
          last_done_km: number | null
          last_done_on: string | null
          next_due_km: number | null
          next_due_on: string | null
          note: string | null
          title: string | null
          trailer_id: string | null
          updated_at: string
          vehicle_id: string | null
        }
        Insert: {
          company_id: string
          created_at?: string
          id?: string
          interval_km?: number | null
          interval_months?: number | null
          kind: string
          last_done_km?: number | null
          last_done_on?: string | null
          next_due_km?: number | null
          next_due_on?: string | null
          note?: string | null
          title?: string | null
          trailer_id?: string | null
          updated_at?: string
          vehicle_id?: string | null
        }
        Update: {
          company_id?: string
          created_at?: string
          id?: string
          interval_km?: number | null
          interval_months?: number | null
          kind?: string
          last_done_km?: number | null
          last_done_on?: string | null
          next_due_km?: number | null
          next_due_on?: string | null
          note?: string | null
          title?: string | null
          trailer_id?: string | null
          updated_at?: string
          vehicle_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "maintenance_items_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "maintenance_items_trailer_id_fkey"
            columns: ["trailer_id"]
            isOneToOne: false
            referencedRelation: "trailers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "maintenance_items_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      maintenance_records: {
        Row: {
          amount_cents: number | null
          company_id: string
          cost_id: string | null
          created_at: string
          created_by: string | null
          currency: string | null
          done_on: string
          id: string
          item_id: string | null
          kind: string
          note: string | null
          odometer_km: number | null
          title: string | null
          trailer_id: string | null
          vehicle_id: string | null
          workshop: string | null
        }
        Insert: {
          amount_cents?: number | null
          company_id: string
          cost_id?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string | null
          done_on: string
          id?: string
          item_id?: string | null
          kind: string
          note?: string | null
          odometer_km?: number | null
          title?: string | null
          trailer_id?: string | null
          vehicle_id?: string | null
          workshop?: string | null
        }
        Update: {
          amount_cents?: number | null
          company_id?: string
          cost_id?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string | null
          done_on?: string
          id?: string
          item_id?: string | null
          kind?: string
          note?: string | null
          odometer_km?: number | null
          title?: string | null
          trailer_id?: string | null
          vehicle_id?: string | null
          workshop?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "maintenance_records_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "maintenance_records_cost_id_fkey"
            columns: ["cost_id"]
            isOneToOne: false
            referencedRelation: "vehicle_costs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "maintenance_records_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "maintenance_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "maintenance_records_trailer_id_fkey"
            columns: ["trailer_id"]
            isOneToOne: false
            referencedRelation: "trailers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "maintenance_records_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      maintenance_reminders: {
        Row: {
          due_key: string
          item_id: string
          sent_at: string
          stage: string
        }
        Insert: {
          due_key: string
          item_id: string
          sent_at?: string
          stage: string
        }
        Update: {
          due_key?: string
          item_id?: string
          sent_at?: string
          stage?: string
        }
        Relationships: [
          {
            foreignKeyName: "maintenance_reminders_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "maintenance_items"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          attachments: Json
          body: string
          conversation_id: string
          created_at: string
          id: string
          sender: Database["public"]["Enums"]["chat_sender"]
          sender_user_id: string | null
        }
        Insert: {
          attachments?: Json
          body: string
          conversation_id: string
          created_at?: string
          id?: string
          sender: Database["public"]["Enums"]["chat_sender"]
          sender_user_id?: string | null
        }
        Update: {
          attachments?: Json
          body?: string
          conversation_id?: string
          created_at?: string
          id?: string
          sender?: Database["public"]["Enums"]["chat_sender"]
          sender_user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string | null
          code: string | null
          company_id: string
          created_at: string
          id: number
          kind: Database["public"]["Enums"]["notification_kind"]
          link: string | null
          params: Json
          read_at: string | null
          title: string | null
          user_id: string | null
        }
        Insert: {
          body?: string | null
          code?: string | null
          company_id: string
          created_at?: string
          id?: never
          kind: Database["public"]["Enums"]["notification_kind"]
          link?: string | null
          params?: Json
          read_at?: string | null
          title?: string | null
          user_id?: string | null
        }
        Update: {
          body?: string | null
          code?: string | null
          company_id?: string
          created_at?: string
          id?: never
          kind?: Database["public"]["Enums"]["notification_kind"]
          link?: string | null
          params?: Json
          read_at?: string | null
          title?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "notifications_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      onboarding_reminders: {
        Row: {
          company_id: string
          day: number
          sent_at: string
          stage: string
        }
        Insert: {
          company_id: string
          day: number
          sent_at?: string
          stage: string
        }
        Update: {
          company_id?: string
          day?: number
          sent_at?: string
          stage?: string
        }
        Relationships: [
          {
            foreignKeyName: "onboarding_reminders_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      operator_profile: {
        Row: {
          bank_name: string | null
          bic: string | null
          brand: string
          business_id: string
          city: string
          country: string
          einvoice_operator: string | null
          einvoice_ovt: string | null
          email: string
          iban: string | null
          legal_name: string
          phone: string | null
          postal_code: string
          singleton: boolean
          street: string
          updated_at: string
          updated_by: string | null
          vat_number: string | null
          website: string | null
        }
        Insert: {
          bank_name?: string | null
          bic?: string | null
          brand?: string
          business_id: string
          city: string
          country?: string
          einvoice_operator?: string | null
          einvoice_ovt?: string | null
          email: string
          iban?: string | null
          legal_name: string
          phone?: string | null
          postal_code: string
          singleton?: boolean
          street: string
          updated_at?: string
          updated_by?: string | null
          vat_number?: string | null
          website?: string | null
        }
        Update: {
          bank_name?: string | null
          bic?: string | null
          brand?: string
          business_id?: string
          city?: string
          country?: string
          einvoice_operator?: string | null
          einvoice_ovt?: string | null
          email?: string
          iban?: string | null
          legal_name?: string
          phone?: string | null
          postal_code?: string
          singleton?: boolean
          street?: string
          updated_at?: string
          updated_by?: string | null
          vat_number?: string | null
          website?: string | null
        }
        Relationships: []
      }
      order_alerts: {
        Row: {
          created_at: string
          kind: string
          order_id: string
        }
        Insert: {
          created_at?: string
          kind: string
          order_id: string
        }
        Update: {
          created_at?: string
          kind?: string
          order_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_alerts_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      order_amendments: {
        Row: {
          acknowledged_at: string | null
          acknowledged_by: string | null
          actor_company_id: string | null
          actor_id: string | null
          actor_name: string | null
          actor_side: string | null
          changes: Json
          created_at: string
          driver_seen_at: string | null
          id: number
          kind: Database["public"]["Enums"]["amendment_kind"]
          order_id: string
          proposal_status: string | null
          reason: string | null
          stop_id: string | null
          stop_label: string | null
          stop_role: Database["public"]["Enums"]["stop_role"] | null
        }
        Insert: {
          acknowledged_at?: string | null
          acknowledged_by?: string | null
          actor_company_id?: string | null
          actor_id?: string | null
          actor_name?: string | null
          actor_side?: string | null
          changes: Json
          created_at?: string
          driver_seen_at?: string | null
          id?: never
          kind: Database["public"]["Enums"]["amendment_kind"]
          order_id: string
          proposal_status?: string | null
          reason?: string | null
          stop_id?: string | null
          stop_label?: string | null
          stop_role?: Database["public"]["Enums"]["stop_role"] | null
        }
        Update: {
          acknowledged_at?: string | null
          acknowledged_by?: string | null
          actor_company_id?: string | null
          actor_id?: string | null
          actor_name?: string | null
          actor_side?: string | null
          changes?: Json
          created_at?: string
          driver_seen_at?: string | null
          id?: never
          kind?: Database["public"]["Enums"]["amendment_kind"]
          order_id?: string
          proposal_status?: string | null
          reason?: string | null
          stop_id?: string | null
          stop_label?: string | null
          stop_role?: Database["public"]["Enums"]["stop_role"] | null
        }
        Relationships: [
          {
            foreignKeyName: "order_amendments_actor_company_id_fkey"
            columns: ["actor_company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_amendments_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_amendments_stop_id_fkey"
            columns: ["stop_id"]
            isOneToOne: false
            referencedRelation: "order_stops"
            referencedColumns: ["id"]
          },
        ]
      }
      order_change_requests: {
        Row: {
          address: string | null
          amendment_id: number | null
          created_at: string
          driver_id: string | null
          id: string
          lat: number | null
          lon: number | null
          message: string
          order_id: string
          resolution: string | null
          resolved_at: string | null
          resolved_by: string | null
          stop_id: string | null
        }
        Insert: {
          address?: string | null
          amendment_id?: number | null
          created_at?: string
          driver_id?: string | null
          id?: string
          lat?: number | null
          lon?: number | null
          message: string
          order_id: string
          resolution?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          stop_id?: string | null
        }
        Update: {
          address?: string | null
          amendment_id?: number | null
          created_at?: string
          driver_id?: string | null
          id?: string
          lat?: number | null
          lon?: number | null
          message?: string
          order_id?: string
          resolution?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          stop_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "order_change_requests_amendment_id_fkey"
            columns: ["amendment_id"]
            isOneToOne: false
            referencedRelation: "order_amendments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_change_requests_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_change_requests_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_change_requests_stop_id_fkey"
            columns: ["stop_id"]
            isOneToOne: false
            referencedRelation: "order_stops"
            referencedColumns: ["id"]
          },
        ]
      }
      order_direct_requests: {
        Row: {
          carrier_company_id: string
          decided_at: string | null
          id: number
          order_id: string
          outcome: Database["public"]["Enums"]["direct_outcome"]
          sent_at: string
          sent_by: string | null
          vehicle_id: string
        }
        Insert: {
          carrier_company_id: string
          decided_at?: string | null
          id?: never
          order_id: string
          outcome?: Database["public"]["Enums"]["direct_outcome"]
          sent_at?: string
          sent_by?: string | null
          vehicle_id: string
        }
        Update: {
          carrier_company_id?: string
          decided_at?: string | null
          id?: never
          order_id?: string
          outcome?: Database["public"]["Enums"]["direct_outcome"]
          sent_at?: string
          sent_by?: string | null
          vehicle_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_direct_requests_carrier_company_id_fkey"
            columns: ["carrier_company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_direct_requests_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_direct_requests_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      order_documents: {
        Row: {
          angle: string | null
          captured_at: string | null
          captured_lat: number | null
          captured_lon: number | null
          created_at: string
          external_id: string | null
          file_name: string
          id: string
          kind: Database["public"]["Enums"]["trip_document_kind"]
          mime_type: string
          order_id: string
          phase: Database["public"]["Enums"]["trip_phase"] | null
          signer_name: string | null
          size_bytes: number
          source: Database["public"]["Enums"]["trip_document_source"]
          stop_id: string | null
          storage_path: string
          subject: Database["public"]["Enums"]["photo_subject"] | null
          uploaded_by: string | null
        }
        Insert: {
          angle?: string | null
          captured_at?: string | null
          captured_lat?: number | null
          captured_lon?: number | null
          created_at?: string
          external_id?: string | null
          file_name: string
          id?: string
          kind: Database["public"]["Enums"]["trip_document_kind"]
          mime_type: string
          order_id: string
          phase?: Database["public"]["Enums"]["trip_phase"] | null
          signer_name?: string | null
          size_bytes: number
          source?: Database["public"]["Enums"]["trip_document_source"]
          stop_id?: string | null
          storage_path: string
          subject?: Database["public"]["Enums"]["photo_subject"] | null
          uploaded_by?: string | null
        }
        Update: {
          angle?: string | null
          captured_at?: string | null
          captured_lat?: number | null
          captured_lon?: number | null
          created_at?: string
          external_id?: string | null
          file_name?: string
          id?: string
          kind?: Database["public"]["Enums"]["trip_document_kind"]
          mime_type?: string
          order_id?: string
          phase?: Database["public"]["Enums"]["trip_phase"] | null
          signer_name?: string | null
          size_bytes?: number
          source?: Database["public"]["Enums"]["trip_document_source"]
          stop_id?: string | null
          storage_path?: string
          subject?: Database["public"]["Enums"]["photo_subject"] | null
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "order_documents_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_documents_stop_id_fkey"
            columns: ["stop_id"]
            isOneToOne: false
            referencedRelation: "order_stops"
            referencedColumns: ["id"]
          },
        ]
      }
      order_email_drafts: {
        Row: {
          amends_order_id: string | null
          company_id: string
          created_at: string
          draft: Json | null
          from_address: string
          id: string
          message_id: string
          order_id: string | null
          provider_email_id: string | null
          received_at: string
          status: string
          subject: string
          updated_at: string
        }
        Insert: {
          amends_order_id?: string | null
          company_id: string
          created_at?: string
          draft?: Json | null
          from_address: string
          id?: string
          message_id: string
          order_id?: string | null
          provider_email_id?: string | null
          received_at: string
          status?: string
          subject?: string
          updated_at?: string
        }
        Update: {
          amends_order_id?: string | null
          company_id?: string
          created_at?: string
          draft?: Json | null
          from_address?: string
          id?: string
          message_id?: string
          order_id?: string | null
          provider_email_id?: string | null
          received_at?: string
          status?: string
          subject?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_email_drafts_amends_order_id_fkey"
            columns: ["amends_order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_email_drafts_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_email_drafts_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      order_events: {
        Row: {
          actor_id: string | null
          created_at: string
          from_status: Database["public"]["Enums"]["order_status"] | null
          id: number
          note: string | null
          order_id: string
          to_status: Database["public"]["Enums"]["order_status"]
        }
        Insert: {
          actor_id?: string | null
          created_at?: string
          from_status?: Database["public"]["Enums"]["order_status"] | null
          id?: never
          note?: string | null
          order_id: string
          to_status: Database["public"]["Enums"]["order_status"]
        }
        Update: {
          actor_id?: string | null
          created_at?: string
          from_status?: Database["public"]["Enums"]["order_status"] | null
          id?: never
          note?: string | null
          order_id?: string
          to_status?: Database["public"]["Enums"]["order_status"]
        }
        Relationships: [
          {
            foreignKeyName: "order_events_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      order_inbox_addresses: {
        Row: {
          allowed_senders: string[]
          company_id: string
          created_at: string
          rotated_at: string | null
          rotated_by: string | null
          token: string
        }
        Insert: {
          allowed_senders?: string[]
          company_id: string
          created_at?: string
          rotated_at?: string | null
          rotated_by?: string | null
          token: string
        }
        Update: {
          allowed_senders?: string[]
          company_id?: string
          created_at?: string
          rotated_at?: string | null
          rotated_by?: string | null
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_inbox_addresses_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: true
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      order_messages: {
        Row: {
          author_driver_id: string | null
          author_name: string | null
          author_role: string
          author_user_id: string | null
          auto: Json | null
          body: string
          carrier_company_id: string | null
          created_at: string
          id: number
          order_id: string
          quick_code: string | null
          source_lang: string | null
          translations: Json
        }
        Insert: {
          author_driver_id?: string | null
          author_name?: string | null
          author_role: string
          author_user_id?: string | null
          auto?: Json | null
          body: string
          carrier_company_id?: string | null
          created_at?: string
          id?: never
          order_id: string
          quick_code?: string | null
          source_lang?: string | null
          translations?: Json
        }
        Update: {
          author_driver_id?: string | null
          author_name?: string | null
          author_role?: string
          author_user_id?: string | null
          auto?: Json | null
          body?: string
          carrier_company_id?: string | null
          created_at?: string
          id?: never
          order_id?: string
          quick_code?: string | null
          source_lang?: string | null
          translations?: Json
        }
        Relationships: [
          {
            foreignKeyName: "order_messages_author_driver_id_fkey"
            columns: ["author_driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_messages_carrier_company_id_fkey"
            columns: ["carrier_company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_messages_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      order_offers: {
        Row: {
          carrier_company_id: string
          combo_id: string | null
          created_at: string
          created_by: string | null
          id: string
          order_id: string
          note: string | null
          origin: Database["public"]["Enums"]["offer_origin"]
          price_cents: number | null
          price_updated_at: string | null
          trailer_id: string | null
          vehicle_id: string
        }
        Insert: {
          carrier_company_id: string
          combo_id?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          note?: string | null
          order_id: string
          origin?: Database["public"]["Enums"]["offer_origin"]
          price_cents?: number | null
          price_updated_at?: string | null
          trailer_id?: string | null
          vehicle_id: string
        }
        Update: {
          carrier_company_id?: string
          combo_id?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          note?: string | null
          order_id?: string
          origin?: Database["public"]["Enums"]["offer_origin"]
          price_cents?: number | null
          price_updated_at?: string | null
          trailer_id?: string | null
          vehicle_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_offers_carrier_company_id_fkey"
            columns: ["carrier_company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_offers_combo_id_fkey"
            columns: ["combo_id"]
            isOneToOne: false
            referencedRelation: "vehicle_combos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_offers_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_offers_trailer_id_fkey"
            columns: ["trailer_id"]
            isOneToOne: false
            referencedRelation: "trailers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_offers_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      order_ratings: {
        Row: {
          carrier_company_id: string
          comment: string | null
          created_at: string
          order_id: string
          rated_by: string | null
          score: number
          shipper_company_id: string
          updated_at: string
        }
        Insert: {
          carrier_company_id: string
          comment?: string | null
          created_at?: string
          order_id: string
          rated_by?: string | null
          score: number
          shipper_company_id: string
          updated_at?: string
        }
        Update: {
          carrier_company_id?: string
          comment?: string | null
          created_at?: string
          order_id?: string
          rated_by?: string | null
          score?: number
          shipper_company_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_ratings_carrier_company_id_fkey"
            columns: ["carrier_company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_ratings_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_ratings_shipper_company_id_fkey"
            columns: ["shipper_company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      order_stop_alerts: {
        Row: {
          created_at: string
          kind: string
          minutes: number
          stop_id: string
        }
        Insert: {
          created_at?: string
          kind: string
          minutes: number
          stop_id: string
        }
        Update: {
          created_at?: string
          kind?: string
          minutes?: number
          stop_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_stop_alerts_stop_id_fkey"
            columns: ["stop_id"]
            isOneToOne: false
            referencedRelation: "order_stops"
            referencedColumns: ["id"]
          },
        ]
      }
      order_stops: {
        Row: {
          address: string
          arrived_at: string | null
          arrived_lat: number | null
          arrived_lon: number | null
          cargo_weight_kg: number | null
          city: string
          company_name: string | null
          completed_accuracy_m: number | null
          completed_at: string | null
          completed_lat: number | null
          completed_lon: number | null
          consignee: string | null
          contact_name: string | null
          contact_phone: string | null
          country: string | null
          created_at: string
          damage_note: string | null
          eta_at: string | null
          eta_source: Database["public"]["Enums"]["eta_source"] | null
          eta_updated_at: string | null
          external_ref: string | null
          geocode_score: number | null
          id: string
          lat: number | null
          leg_distance_m: number | null
          leg_duration_s: number | null
          lon: number | null
          note: string | null
          order_id: string
          place_kind: Database["public"]["Enums"]["place_kind"] | null
          place_name: string | null
          role: Database["public"]["Enums"]["stop_role"]
          scheduled_date: string | null
          scheduled_time: string | null
          seal_required: boolean | null
          sequence: number
          trailer_loaded: boolean | null
          updated_at: string
        }
        Insert: {
          address: string
          arrived_at?: string | null
          arrived_lat?: number | null
          arrived_lon?: number | null
          cargo_weight_kg?: number | null
          city: string
          company_name?: string | null
          completed_accuracy_m?: number | null
          completed_at?: string | null
          completed_lat?: number | null
          completed_lon?: number | null
          consignee?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          country?: string | null
          created_at?: string
          damage_note?: string | null
          eta_at?: string | null
          eta_source?: Database["public"]["Enums"]["eta_source"] | null
          eta_updated_at?: string | null
          external_ref?: string | null
          geocode_score?: number | null
          id?: string
          lat?: number | null
          leg_distance_m?: number | null
          leg_duration_s?: number | null
          lon?: number | null
          note?: string | null
          order_id: string
          place_kind?: Database["public"]["Enums"]["place_kind"] | null
          place_name?: string | null
          role: Database["public"]["Enums"]["stop_role"]
          scheduled_date?: string | null
          scheduled_time?: string | null
          seal_required?: boolean | null
          sequence: number
          trailer_loaded?: boolean | null
          updated_at?: string
        }
        Update: {
          address?: string
          arrived_at?: string | null
          arrived_lat?: number | null
          arrived_lon?: number | null
          cargo_weight_kg?: number | null
          city?: string
          company_name?: string | null
          completed_accuracy_m?: number | null
          completed_at?: string | null
          completed_lat?: number | null
          completed_lon?: number | null
          consignee?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          country?: string | null
          created_at?: string
          damage_note?: string | null
          eta_at?: string | null
          eta_source?: Database["public"]["Enums"]["eta_source"] | null
          eta_updated_at?: string | null
          external_ref?: string | null
          geocode_score?: number | null
          id?: string
          lat?: number | null
          leg_distance_m?: number | null
          leg_duration_s?: number | null
          lon?: number | null
          note?: string | null
          order_id?: string
          place_kind?: Database["public"]["Enums"]["place_kind"] | null
          place_name?: string | null
          role?: Database["public"]["Enums"]["stop_role"]
          scheduled_date?: string | null
          scheduled_time?: string | null
          seal_required?: boolean | null
          sequence?: number
          trailer_loaded?: boolean | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_stops_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      order_waste: {
        Row: {
          basel_code: string | null
          consignee_address: string | null
          consignee_contact: string | null
          consignee_name: string | null
          contract_ref: string | null
          created_at: string
          description: string | null
          diwass_number: string | null
          ewc_code: string | null
          facility_address: string | null
          facility_name: string | null
          order_id: string
          procedure: string
          producer_address: string | null
          producer_name: string | null
          quantity_kg: number | null
          recovery_code: string | null
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          basel_code?: string | null
          consignee_address?: string | null
          consignee_contact?: string | null
          consignee_name?: string | null
          contract_ref?: string | null
          created_at?: string
          description?: string | null
          diwass_number?: string | null
          ewc_code?: string | null
          facility_address?: string | null
          facility_name?: string | null
          order_id: string
          procedure?: string
          producer_address?: string | null
          producer_name?: string | null
          quantity_kg?: number | null
          recovery_code?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          basel_code?: string | null
          consignee_address?: string | null
          consignee_contact?: string | null
          consignee_name?: string | null
          contract_ref?: string | null
          created_at?: string
          description?: string | null
          diwass_number?: string | null
          ewc_code?: string | null
          facility_address?: string | null
          facility_name?: string | null
          order_id?: string
          procedure?: string
          producer_address?: string | null
          producer_name?: string | null
          quantity_kg?: number | null
          recovery_code?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "order_waste_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          carrier_invoice_id: string | null
          resale_allowed_at?: string | null
          resale_allowed_by?: string | null
          assigned_company_id: string | null
          assigned_driver_id: string | null
          assigned_trailer_id: string | null
          assigned_vehicle_id: string | null
          billing: Database["public"]["Enums"]["billing_status"]
          chosen_offer_id: string | null
          closed_at: string | null
          comment: string | null
          commission_bps: number | null
          container_feet: number | null
          contract_party: Database["public"]["Enums"]["contract_party"]
          created_at: string
          created_by: string | null
          currency: string
          deadline_at: string | null
          desk_contract: Database["public"]["Enums"]["contract_party"]
          dispatch_mode: Database["public"]["Enums"]["dispatch_mode"]
          distance_auto_km: number | null
          distance_km: number | null
          distance_source: Database["public"]["Enums"]["distance_source"]
          group_released_at: string | null
          group_until: string | null
          group_vehicle_ids: string[] | null
          haul_kind: Database["public"]["Enums"]["haul_kind"]
          id: string
          invoice_ref: string | null
          invoiced_at: string | null
          ldm: number | null
          material_code: string | null
          order_type: Database["public"]["Enums"]["order_type"]
          paid_at: string | null
          planned_qty: number | null
          planned_volume_m3: number | null
          pricing_mode: string
          published_at: string | null
          rate_cents: number | null
          rate_per_km_cents: number | null
          ref: string
          required_body: string | null
          required_loading: string[]
          route_bounds: Json | null
          route_computed_at: string | null
          route_fingerprint: string | null
          route_geometry: string | null
          semi_features: string[]
          settled_at: string | null
          shipper_company_id: string
          shipper_company_kind: Database["public"]["Enums"]["party_role"]
          shipper_fee_bps: number | null
          shipper_ref: string | null
          site_pricing: Database["public"]["Enums"]["site_pricing"] | null
          site_rate_cents: number | null
          status: Database["public"]["Enums"]["order_status"]
          terms_document_id: string | null
          tipper_config: string | null
          track_token: string | null
          trailer: string | null
          trailer_plate: string | null
          updated_at: string
          waiting: Json
          waiting_cents: number
        }
        Insert: {
          resale_allowed_at?: string | null
          resale_allowed_by?: string | null
          carrier_invoice_id?: string | null
          assigned_company_id?: string | null
          assigned_driver_id?: string | null
          assigned_trailer_id?: string | null
          assigned_vehicle_id?: string | null
          billing?: Database["public"]["Enums"]["billing_status"]
          chosen_offer_id?: string | null
          closed_at?: string | null
          comment?: string | null
          commission_bps?: number | null
          container_feet?: number | null
          contract_party?: Database["public"]["Enums"]["contract_party"]
          created_at?: string
          created_by?: string | null
          currency?: string
          deadline_at?: string | null
          desk_contract?: Database["public"]["Enums"]["contract_party"]
          dispatch_mode?: Database["public"]["Enums"]["dispatch_mode"]
          distance_auto_km?: number | null
          distance_km?: number | null
          distance_source?: Database["public"]["Enums"]["distance_source"]
          group_released_at?: string | null
          group_until?: string | null
          group_vehicle_ids?: string[] | null
          haul_kind?: Database["public"]["Enums"]["haul_kind"]
          id?: string
          invoice_ref?: string | null
          invoiced_at?: string | null
          ldm?: number | null
          material_code?: string | null
          order_type: Database["public"]["Enums"]["order_type"]
          paid_at?: string | null
          planned_qty?: number | null
          planned_volume_m3?: number | null
          pricing_mode?: string
          published_at?: string | null
          rate_cents?: number | null
          rate_per_km_cents?: number | null
          ref?: string
          required_body?: string | null
          required_loading?: string[]
          route_bounds?: Json | null
          route_computed_at?: string | null
          route_fingerprint?: string | null
          route_geometry?: string | null
          semi_features?: string[]
          settled_at?: string | null
          shipper_company_id: string
          shipper_company_kind?: Database["public"]["Enums"]["party_role"]
          shipper_fee_bps?: number | null
          shipper_ref?: string | null
          site_pricing?: Database["public"]["Enums"]["site_pricing"] | null
          site_rate_cents?: number | null
          status?: Database["public"]["Enums"]["order_status"]
          terms_document_id?: string | null
          tipper_config?: string | null
          track_token?: string | null
          trailer?: string | null
          trailer_plate?: string | null
          updated_at?: string
          waiting?: Json
          waiting_cents?: number
        }
        Update: {
          resale_allowed_at?: string | null
          resale_allowed_by?: string | null
          carrier_invoice_id?: string | null
          assigned_company_id?: string | null
          assigned_driver_id?: string | null
          assigned_trailer_id?: string | null
          assigned_vehicle_id?: string | null
          billing?: Database["public"]["Enums"]["billing_status"]
          chosen_offer_id?: string | null
          closed_at?: string | null
          comment?: string | null
          commission_bps?: number | null
          container_feet?: number | null
          contract_party?: Database["public"]["Enums"]["contract_party"]
          created_at?: string
          created_by?: string | null
          currency?: string
          deadline_at?: string | null
          desk_contract?: Database["public"]["Enums"]["contract_party"]
          dispatch_mode?: Database["public"]["Enums"]["dispatch_mode"]
          distance_auto_km?: number | null
          distance_km?: number | null
          distance_source?: Database["public"]["Enums"]["distance_source"]
          group_released_at?: string | null
          group_until?: string | null
          group_vehicle_ids?: string[] | null
          haul_kind?: Database["public"]["Enums"]["haul_kind"]
          id?: string
          invoice_ref?: string | null
          invoiced_at?: string | null
          ldm?: number | null
          material_code?: string | null
          order_type?: Database["public"]["Enums"]["order_type"]
          paid_at?: string | null
          planned_qty?: number | null
          planned_volume_m3?: number | null
          pricing_mode?: string
          published_at?: string | null
          rate_cents?: number | null
          rate_per_km_cents?: number | null
          ref?: string
          required_body?: string | null
          required_loading?: string[]
          route_bounds?: Json | null
          route_computed_at?: string | null
          route_fingerprint?: string | null
          route_geometry?: string | null
          semi_features?: string[]
          settled_at?: string | null
          shipper_company_id?: string
          shipper_company_kind?: Database["public"]["Enums"]["party_role"]
          shipper_fee_bps?: number | null
          shipper_ref?: string | null
          site_pricing?: Database["public"]["Enums"]["site_pricing"] | null
          site_rate_cents?: number | null
          status?: Database["public"]["Enums"]["order_status"]
          terms_document_id?: string | null
          tipper_config?: string | null
          track_token?: string | null
          trailer?: string | null
          trailer_plate?: string | null
          updated_at?: string
          waiting?: Json
          waiting_cents?: number
        }
        Relationships: [
          {
            foreignKeyName: "orders_assigned_company_id_fkey"
            columns: ["assigned_company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_assigned_driver_id_fkey"
            columns: ["assigned_driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_assigned_trailer_id_fkey"
            columns: ["assigned_trailer_id"]
            isOneToOne: false
            referencedRelation: "trailers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_assigned_vehicle_id_fkey"
            columns: ["assigned_vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_chosen_offer_id_fkey"
            columns: ["chosen_offer_id"]
            isOneToOne: false
            referencedRelation: "order_offers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_company_fk"
            columns: ["shipper_company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_terms_document_id_fkey"
            columns: ["terms_document_id"]
            isOneToOne: false
            referencedRelation: "legal_documents"
            referencedColumns: ["id"]
          },
        ]
      }
      outreach_targets: {
        Row: {
          approved: boolean
          business_id: string | null
          company_name: string
          country: string
          created_at: string
          email: string
          error: string | null
          id: string
          invite_id: string | null
          kind: string
          locale: string
          note: string | null
          priority: number
          sent_at: string | null
          source: string
          status: string
          website: string | null
        }
        Insert: {
          approved?: boolean
          business_id?: string | null
          company_name: string
          country?: string
          created_at?: string
          email: string
          error?: string | null
          id?: string
          invite_id?: string | null
          kind: string
          locale?: string
          note?: string | null
          priority?: number
          sent_at?: string | null
          source: string
          status?: string
          website?: string | null
        }
        Update: {
          approved?: boolean
          business_id?: string | null
          company_name?: string
          country?: string
          created_at?: string
          email?: string
          error?: string | null
          id?: string
          invite_id?: string | null
          kind?: string
          locale?: string
          note?: string | null
          priority?: number
          sent_at?: string | null
          source?: string
          status?: string
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "outreach_targets_invite_id_fkey"
            columns: ["invite_id"]
            isOneToOne: false
            referencedRelation: "shipper_invites"
            referencedColumns: ["id"]
          },
        ]
      }
      place_guides: {
        Row: {
          body: string
          company_id: string | null
          id: string
          lat: number | null
          locale: string
          lon: number | null
          place_key: string
          title: string
          updated_at: string
        }
        Insert: {
          body: string
          company_id?: string | null
          id?: string
          lat?: number | null
          locale?: string
          lon?: number | null
          place_key: string
          title: string
          updated_at?: string
        }
        Update: {
          body?: string
          company_id?: string | null
          id?: string
          lat?: number | null
          locale?: string
          lon?: number | null
          place_key?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "place_guides_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          company_id: string | null
          created_at: string
          full_name: string | null
          id: string
          member_kind: string
          active_role: Database["public"]["Enums"]["party_role"] | null
          phone: string | null
          role: Database["public"]["Enums"]["party_role"]
          updated_at: string
        }
        Insert: {
          company_id?: string | null
          created_at?: string
          full_name?: string | null
          id: string
          member_kind?: string
          active_role?: Database["public"]["Enums"]["party_role"] | null
          phone?: string | null
          role: Database["public"]["Enums"]["party_role"]
          updated_at?: string
        }
        Update: {
          company_id?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          member_kind?: string
          active_role?: Database["public"]["Enums"]["party_role"] | null
          phone?: string | null
          role?: Database["public"]["Enums"]["party_role"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_company_matches_role"
            columns: ["company_id", "role"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id", "kind"]
          },
        ]
      }
      scale_site_receivers: {
        Row: {
          contact_name: string | null
          contact_phone: string | null
          operator_business_id: string | null
          operator_name: string | null
          postal_code: string | null
          site_id: string
          treatment_code: string | null
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          contact_name?: string | null
          contact_phone?: string | null
          operator_business_id?: string | null
          operator_name?: string | null
          postal_code?: string | null
          site_id: string
          treatment_code?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          contact_name?: string | null
          contact_phone?: string | null
          operator_business_id?: string | null
          operator_name?: string | null
          postal_code?: string | null
          site_id?: string
          treatment_code?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "scale_site_receivers_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: true
            referencedRelation: "scale_sites"
            referencedColumns: ["id"]
          },
        ]
      }
      scale_sites: {
        Row: {
          accepts: string | null
          address: string | null
          approved_at: string | null
          city: string | null
          country: string
          created_at: string
          created_by_company: string | null
          id: string
          kind: string
          lat: number | null
          lon: number | null
          mscales: boolean
          name: string
          rejected_at: string | null
        }
        Insert: {
          accepts?: string | null
          address?: string | null
          approved_at?: string | null
          city?: string | null
          country?: string
          created_at?: string
          created_by_company?: string | null
          id?: string
          kind?: string
          lat?: number | null
          lon?: number | null
          mscales?: boolean
          name: string
          rejected_at?: string | null
        }
        Update: {
          accepts?: string | null
          address?: string | null
          approved_at?: string | null
          city?: string | null
          country?: string
          created_at?: string
          created_by_company?: string | null
          id?: string
          kind?: string
          lat?: number | null
          lon?: number | null
          mscales?: boolean
          name?: string
          rejected_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "scale_sites_created_by_company_fkey"
            columns: ["created_by_company"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      shipper_invites: {
        Row: {
          applied_at: string | null
          applied_company_id: string | null
          business_id: string
          carrier_company_id: string | null
          company_name: string
          country: string
          created_at: string
          created_by: string | null
          email: string
          id: string
          invite_kind: string
          origin: string
          token_hash: string
        }
        Insert: {
          applied_at?: string | null
          applied_company_id?: string | null
          business_id: string
          carrier_company_id?: string | null
          company_name: string
          country?: string
          created_at?: string
          created_by?: string | null
          email: string
          id?: string
          invite_kind?: string
          origin?: string
          token_hash: string
        }
        Update: {
          applied_at?: string | null
          applied_company_id?: string | null
          business_id?: string
          carrier_company_id?: string | null
          company_name?: string
          country?: string
          created_at?: string
          created_by?: string | null
          email?: string
          id?: string
          invite_kind?: string
          origin?: string
          token_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "shipper_invites_applied_company_id_fkey"
            columns: ["applied_company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shipper_invites_carrier_company_id_fkey"
            columns: ["carrier_company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      shipper_vehicle_pool: {
        Row: {
          added_at: string
          added_by: string | null
          shipper_company_id: string
          vehicle_id: string
        }
        Insert: {
          added_at?: string
          added_by?: string | null
          shipper_company_id: string
          vehicle_id: string
        }
        Update: {
          added_at?: string
          added_by?: string | null
          shipper_company_id?: string
          vehicle_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "shipper_vehicle_pool_shipper_company_id_fkey"
            columns: ["shipper_company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shipper_vehicle_pool_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      sign_in_devices: {
        Row: {
          country: string | null
          fingerprint: string
          first_seen: string
          id: number
          ip_prefix: string | null
          label: string
          last_seen: string
          user_id: string
        }
        Insert: {
          country?: string | null
          fingerprint: string
          first_seen?: string
          id?: never
          ip_prefix?: string | null
          label: string
          last_seen?: string
          user_id: string
        }
        Update: {
          country?: string | null
          fingerprint?: string
          first_seen?: string
          id?: never
          ip_prefix?: string | null
          label?: string
          last_seen?: string
          user_id?: string
        }
        Relationships: []
      }
      site_days: {
        Row: {
          approval_note: string | null
          approved_at: string | null
          approved_by: string | null
          arrived_at: string
          buffer_minutes: number
          company_id: string
          created_at: string
          day: string
          driver_id: string
          ended_at: string | null
          id: string
          invoice_id: string | null
          job_id: string
          trailer_id: string | null
          vehicle_id: string | null
        }
        Insert: {
          approval_note?: string | null
          approved_at?: string | null
          approved_by?: string | null
          arrived_at: string
          buffer_minutes?: number
          company_id: string
          created_at?: string
          day: string
          driver_id: string
          ended_at?: string | null
          id?: string
          invoice_id?: string | null
          job_id: string
          trailer_id?: string | null
          vehicle_id?: string | null
        }
        Update: {
          approval_note?: string | null
          approved_at?: string | null
          approved_by?: string | null
          arrived_at?: string
          buffer_minutes?: number
          company_id?: string
          created_at?: string
          day?: string
          driver_id?: string
          ended_at?: string | null
          id?: string
          invoice_id?: string | null
          job_id?: string
          trailer_id?: string | null
          vehicle_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "site_days_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "site_days_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "site_days_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "carrier_invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "site_days_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "site_jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "site_days_trailer_id_fkey"
            columns: ["trailer_id"]
            isOneToOne: false
            referencedRelation: "trailers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "site_days_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      site_jobs: {
        Row: {
          address: string | null
          buffer_minutes: number
          company_id: string
          contaminated: boolean
          country: string
          created_at: string
          currency: string
          customer_business_id: string | null
          customer_city: string | null
          customer_contact_name: string | null
          customer_contact_phone: string | null
          customer_country: string
          customer_email: string | null
          customer_name: string
          customer_postal_code: string | null
          customer_street: string | null
          customer_vat_id: string | null
          foreman_token: string
          hazard_codes: string[]
          hazard_composition: string | null
          id: string
          invoice_schedule: string
          lat: number | null
          lon: number | null
          material_code: string
          name: string
          order_id: string | null
          payment_term_days: number
          pricing: Database["public"]["Enums"]["site_pricing"]
          rate_cents: number
          receiving_site_id: string | null
          status: string
          treatment_code: string | null
          updated_at: string
        }
        Insert: {
          address?: string | null
          buffer_minutes?: number
          company_id: string
          contaminated?: boolean
          country?: string
          created_at?: string
          currency: string
          customer_business_id?: string | null
          customer_city?: string | null
          customer_contact_name?: string | null
          customer_contact_phone?: string | null
          customer_country?: string
          customer_email?: string | null
          customer_name: string
          customer_postal_code?: string | null
          customer_street?: string | null
          customer_vat_id?: string | null
          foreman_token?: string
          hazard_codes?: string[]
          hazard_composition?: string | null
          id?: string
          invoice_schedule?: string
          lat?: number | null
          lon?: number | null
          material_code?: string
          name: string
          order_id?: string | null
          payment_term_days?: number
          pricing?: Database["public"]["Enums"]["site_pricing"]
          rate_cents?: number
          receiving_site_id?: string | null
          status?: string
          treatment_code?: string | null
          updated_at?: string
        }
        Update: {
          address?: string | null
          buffer_minutes?: number
          company_id?: string
          contaminated?: boolean
          country?: string
          created_at?: string
          currency?: string
          customer_business_id?: string | null
          customer_city?: string | null
          customer_contact_name?: string | null
          customer_contact_phone?: string | null
          customer_country?: string
          customer_email?: string | null
          customer_name?: string
          customer_postal_code?: string | null
          customer_street?: string | null
          customer_vat_id?: string | null
          foreman_token?: string
          hazard_codes?: string[]
          hazard_composition?: string | null
          id?: string
          invoice_schedule?: string
          lat?: number | null
          lon?: number | null
          material_code?: string
          name?: string
          order_id?: string | null
          payment_term_days?: number
          pricing?: Database["public"]["Enums"]["site_pricing"]
          rate_cents?: number
          receiving_site_id?: string | null
          status?: string
          treatment_code?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "site_jobs_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "site_jobs_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "site_jobs_receiving_site_id_fkey"
            columns: ["receiving_site_id"]
            isOneToOne: false
            referencedRelation: "scale_sites"
            referencedColumns: ["id"]
          },
        ]
      }
      site_loads: {
        Row: {
          company_id: string
          created_at: string
          day_id: string
          event_id: string | null
          gross_kg: number | null
          id: string
          job_id: string
          material_code: string
          net_kg: number | null
          scale_site_id: string | null
          siirto_document_id: string | null
          siirto_error: string | null
          siirto_sent_at: string | null
          tare_kg: number | null
          ticket_no: string | null
          unloaded_at: string
        }
        Insert: {
          company_id: string
          created_at?: string
          day_id: string
          event_id?: string | null
          gross_kg?: number | null
          id?: string
          job_id: string
          material_code: string
          net_kg?: number | null
          scale_site_id?: string | null
          siirto_document_id?: string | null
          siirto_error?: string | null
          siirto_sent_at?: string | null
          tare_kg?: number | null
          ticket_no?: string | null
          unloaded_at: string
        }
        Update: {
          company_id?: string
          created_at?: string
          day_id?: string
          event_id?: string | null
          gross_kg?: number | null
          id?: string
          job_id?: string
          material_code?: string
          net_kg?: number | null
          scale_site_id?: string | null
          siirto_document_id?: string | null
          siirto_error?: string | null
          siirto_sent_at?: string | null
          tare_kg?: number | null
          ticket_no?: string | null
          unloaded_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "site_loads_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "site_loads_day_id_fkey"
            columns: ["day_id"]
            isOneToOne: false
            referencedRelation: "site_days"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "site_loads_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "site_jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "site_loads_scale_site_id_fkey"
            columns: ["scale_site_id"]
            isOneToOne: false
            referencedRelation: "scale_sites"
            referencedColumns: ["id"]
          },
        ]
      }
      support_messages: {
        Row: {
          body: string
          company_id: string
          created_at: string
          from_email: string
          handled_at: string | null
          handled_by: string | null
          id: number
          role: Database["public"]["Enums"]["party_role"]
          subject: string
          user_id: string | null
        }
        Insert: {
          body: string
          company_id: string
          created_at?: string
          from_email: string
          handled_at?: string | null
          handled_by?: string | null
          id?: never
          role: Database["public"]["Enums"]["party_role"]
          subject: string
          user_id?: string | null
        }
        Update: {
          body?: string
          company_id?: string
          created_at?: string
          from_email?: string
          handled_at?: string | null
          handled_by?: string | null
          id?: never
          role?: Database["public"]["Enums"]["party_role"]
          subject?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "support_messages_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      tes_rule_sets: {
        Row: {
          availability_bps: number
          base_hourly_cents: number
          base_monthly_cents: number | null
          based_on: string | null
          company_id: string | null
          country: string
          created_at: string
          created_by: string | null
          currency: string
          daily_regular_minutes: number
          evening_bps: number
          evening_cents: number
          evening_end: string | null
          evening_start: string | null
          holiday_bps: number
          holidays_as_sunday: boolean
          id: string
          legality: string
          min_hourly_floor: Json
          min_monthly_cents: number | null
          min_paid_minutes: number
          name: string
          night_bps: number
          night_cents: number
          night_end: string | null
          night_start: string | null
          note: string | null
          overtime_basis: string
          overtime1_bps: number
          overtime1_minutes: number
          overtime2_bps: number
          period_anchor: string
          period_regular_minutes: number
          saturday_bps: number
          source_note: string | null
          sunday_bps: number
          template_code: string | null
          updated_at: string
          valid_from: string
          week_daily_limit_minutes: number | null
          week_weekdays_only: boolean
          weekly_regular_minutes: number
        }
        Insert: {
          availability_bps?: number
          base_hourly_cents: number
          base_monthly_cents?: number | null
          based_on?: string | null
          company_id?: string | null
          country?: string
          created_at?: string
          created_by?: string | null
          currency: string
          daily_regular_minutes?: number
          evening_bps?: number
          evening_cents?: number
          evening_end?: string | null
          evening_start?: string | null
          holiday_bps?: number
          holidays_as_sunday?: boolean
          id?: string
          legality?: string
          min_hourly_floor?: Json
          min_monthly_cents?: number | null
          min_paid_minutes?: number
          name: string
          night_bps?: number
          night_cents?: number
          night_end?: string | null
          night_start?: string | null
          note?: string | null
          overtime_basis?: string
          overtime1_bps?: number
          overtime1_minutes?: number
          overtime2_bps?: number
          period_anchor?: string
          period_regular_minutes?: number
          saturday_bps?: number
          source_note?: string | null
          sunday_bps?: number
          template_code?: string | null
          updated_at?: string
          valid_from: string
          week_daily_limit_minutes?: number | null
          week_weekdays_only?: boolean
          weekly_regular_minutes?: number
        }
        Update: {
          availability_bps?: number
          base_hourly_cents?: number
          base_monthly_cents?: number | null
          based_on?: string | null
          company_id?: string | null
          country?: string
          created_at?: string
          created_by?: string | null
          currency?: string
          daily_regular_minutes?: number
          evening_bps?: number
          evening_cents?: number
          evening_end?: string | null
          evening_start?: string | null
          holiday_bps?: number
          holidays_as_sunday?: boolean
          id?: string
          legality?: string
          min_hourly_floor?: Json
          min_monthly_cents?: number | null
          min_paid_minutes?: number
          name?: string
          night_bps?: number
          night_cents?: number
          night_end?: string | null
          night_start?: string | null
          note?: string | null
          overtime_basis?: string
          overtime1_bps?: number
          overtime1_minutes?: number
          overtime2_bps?: number
          period_anchor?: string
          period_regular_minutes?: number
          saturday_bps?: number
          source_note?: string | null
          sunday_bps?: number
          template_code?: string | null
          updated_at?: string
          valid_from?: string
          week_daily_limit_minutes?: number | null
          week_weekdays_only?: boolean
          weekly_regular_minutes?: number
        }
        Relationships: [
          {
            foreignKeyName: "tes_rule_sets_based_on_fkey"
            columns: ["based_on"]
            isOneToOne: false
            referencedRelation: "tes_rule_sets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tes_rule_sets_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      tes_wage_rates: {
        Row: {
          grade: string
          hourly_cents: number
          id: string
          label: string
          rule_set_id: string
          sort: number
          valid_from: string
        }
        Insert: {
          grade: string
          hourly_cents: number
          id?: string
          label: string
          rule_set_id: string
          sort?: number
          valid_from: string
        }
        Update: {
          grade?: string
          hourly_cents?: number
          id?: string
          label?: string
          rule_set_id?: string
          sort?: number
          valid_from?: string
        }
        Relationships: [
          {
            foreignKeyName: "tes_wage_rates_rule_set_id_fkey"
            columns: ["rule_set_id"]
            isOneToOne: false
            referencedRelation: "tes_rule_sets"
            referencedColumns: ["id"]
          },
        ]
      }
      trailers: {
        Row: {
          axles: number
          body_type: Database["public"]["Enums"]["body_type"] | null
          body_volume_m3: number | null
          company_id: string
          coupling_distance_m: number | null
          created_at: string
          gross_max_kg: number | null
          id: string
          inner_height_m: number | null
          inner_length_m: number | null
          inner_width_m: number | null
          kind: Database["public"]["Enums"]["trailer_kind"]
          ldm: number | null
          length_m: number | null
          loading: string[]
          payload_kg: number | null
          plate: string
          semi_features: string[]
          tare_kg: number | null
          twin_wheels: boolean
          updated_at: string
        }
        Insert: {
          axles: number
          body_type?: Database["public"]["Enums"]["body_type"] | null
          body_volume_m3?: number | null
          company_id: string
          coupling_distance_m?: number | null
          created_at?: string
          gross_max_kg?: number | null
          id?: string
          inner_height_m?: number | null
          inner_length_m?: number | null
          inner_width_m?: number | null
          kind: Database["public"]["Enums"]["trailer_kind"]
          ldm?: number | null
          length_m?: number | null
          loading?: string[]
          payload_kg?: number | null
          plate: string
          semi_features?: string[]
          tare_kg?: number | null
          twin_wheels?: boolean
          updated_at?: string
        }
        Update: {
          axles?: number
          body_type?: Database["public"]["Enums"]["body_type"] | null
          body_volume_m3?: number | null
          company_id?: string
          coupling_distance_m?: number | null
          created_at?: string
          gross_max_kg?: number | null
          id?: string
          inner_height_m?: number | null
          inner_length_m?: number | null
          inner_width_m?: number | null
          kind?: Database["public"]["Enums"]["trailer_kind"]
          ldm?: number | null
          length_m?: number | null
          loading?: string[]
          payload_kg?: number | null
          plate?: string
          semi_features?: string[]
          tare_kg?: number | null
          twin_wheels?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "trailers_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      training_progress: {
        Row: {
          box: number
          card_key: string
          correct_count: number
          driver_id: string
          due_at: string
          last_answered_at: string
          wrong_count: number
        }
        Insert: {
          box: number
          card_key: string
          correct_count?: number
          driver_id: string
          due_at: string
          last_answered_at: string
          wrong_count?: number
        }
        Update: {
          box?: number
          card_key?: string
          correct_count?: number
          driver_id?: string
          due_at?: string
          last_answered_at?: string
          wrong_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "training_progress_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
        ]
      }
      training_questions: {
        Row: {
          active: boolean
          card_key: string
          correct_index: number
          created_at: string
          explanation: string
          hint: string | null
          id: string
          legal_ref: string | null
          locale: string
          module: string
          options: Json
          question: string
          reviewed_at: string | null
          reviewed_by: string | null
          updated_at: string
          valid_from: string | null
        }
        Insert: {
          active?: boolean
          card_key: string
          correct_index: number
          created_at?: string
          explanation: string
          hint?: string | null
          id?: string
          legal_ref?: string | null
          locale: string
          module: string
          options: Json
          question: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          updated_at?: string
          valid_from?: string | null
        }
        Update: {
          active?: boolean
          card_key?: string
          correct_index?: number
          created_at?: string
          explanation?: string
          hint?: string | null
          id?: string
          legal_ref?: string | null
          locale?: string
          module?: string
          options?: Json
          question?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          updated_at?: string
          valid_from?: string | null
        }
        Relationships: []
      }
      vehicle_checks: {
        Row: {
          carrier_confirmed_at: string | null
          carrier_confirmed_by: string | null
          carrier_reason: string | null
          created_at: string
          driver_matches: boolean | null
          expected_plate: string | null
          expected_trailer_plate: string | null
          gps_distance_m: number | null
          gps_seen_at: string | null
          id: string
          order_id: string
          reasons: Json
          reported_plate: string | null
          reported_trailer_plate: string | null
          shipper_confirmed_at: string | null
          shipper_confirmed_by: string | null
          shipper_reason: string | null
          source: string
          stop_id: string
          verdict: string
        }
        Insert: {
          carrier_confirmed_at?: string | null
          carrier_confirmed_by?: string | null
          carrier_reason?: string | null
          created_at?: string
          driver_matches?: boolean | null
          expected_plate?: string | null
          expected_trailer_plate?: string | null
          gps_distance_m?: number | null
          gps_seen_at?: string | null
          id?: string
          order_id: string
          reasons?: Json
          reported_plate?: string | null
          reported_trailer_plate?: string | null
          shipper_confirmed_at?: string | null
          shipper_confirmed_by?: string | null
          shipper_reason?: string | null
          source: string
          stop_id: string
          verdict: string
        }
        Update: {
          carrier_confirmed_at?: string | null
          carrier_confirmed_by?: string | null
          carrier_reason?: string | null
          created_at?: string
          driver_matches?: boolean | null
          expected_plate?: string | null
          expected_trailer_plate?: string | null
          gps_distance_m?: number | null
          gps_seen_at?: string | null
          id?: string
          order_id?: string
          reasons?: Json
          reported_plate?: string | null
          reported_trailer_plate?: string | null
          shipper_confirmed_at?: string | null
          shipper_confirmed_by?: string | null
          shipper_reason?: string | null
          source?: string
          stop_id?: string
          verdict?: string
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_checks_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_checks_stop_id_fkey"
            columns: ["stop_id"]
            isOneToOne: true
            referencedRelation: "order_stops"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicle_combos: {
        Row: {
          axles: number
          bodies: string[]
          company_id: string
          country: string
          created_at: string
          id: string
          kind: string
          ldm: number | null
          legal_kg: number
          loading: string[]
          name: string
          payload_kg: number | null
          semi_features: string[]
          trailer_id: string | null
          updated_at: string
          vehicle_id: string
          volume_m3: number | null
        }
        Insert: {
          axles: number
          bodies?: string[]
          company_id: string
          country?: string
          created_at?: string
          id?: string
          kind: string
          ldm?: number | null
          legal_kg: number
          loading?: string[]
          name: string
          payload_kg?: number | null
          semi_features?: string[]
          trailer_id?: string | null
          updated_at?: string
          vehicle_id: string
          volume_m3?: number | null
        }
        Update: {
          axles?: number
          bodies?: string[]
          company_id?: string
          country?: string
          created_at?: string
          id?: string
          kind?: string
          ldm?: number | null
          legal_kg?: number
          loading?: string[]
          name?: string
          payload_kg?: number | null
          semi_features?: string[]
          trailer_id?: string | null
          updated_at?: string
          vehicle_id?: string
          volume_m3?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_combos_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_combos_trailer_id_fkey"
            columns: ["trailer_id"]
            isOneToOne: false
            referencedRelation: "trailers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_combos_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicle_costs: {
        Row: {
          amount_cents: number
          category: string
          company_id: string
          created_at: string
          created_by: string | null
          currency: string
          id: string
          note: string | null
          spent_on: string
          supplier: string | null
          vehicle_id: string
        }
        Insert: {
          amount_cents: number
          category: string
          company_id: string
          created_at?: string
          created_by?: string | null
          currency: string
          id?: string
          note?: string | null
          spent_on: string
          supplier?: string | null
          vehicle_id: string
        }
        Update: {
          amount_cents?: number
          category?: string
          company_id?: string
          created_at?: string
          created_by?: string | null
          currency?: string
          id?: string
          note?: string | null
          spent_on?: string
          supplier?: string | null
          vehicle_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_costs_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_costs_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicle_defects: {
        Row: {
          area: string
          company_id: string
          description: string
          driver_id: string | null
          event_id: string | null
          id: string
          inspection_id: string | null
          odometer_km: number | null
          photo_path: string | null
          record_id: string | null
          reported_at: string
          reported_by: string | null
          resolution_note: string | null
          resolved_at: string | null
          resolved_by: string | null
          severity: string
          status: string
          trailer_id: string | null
          vehicle_id: string | null
        }
        Insert: {
          area: string
          company_id: string
          description: string
          driver_id?: string | null
          event_id?: string | null
          id?: string
          inspection_id?: string | null
          odometer_km?: number | null
          photo_path?: string | null
          record_id?: string | null
          reported_at?: string
          reported_by?: string | null
          resolution_note?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          severity?: string
          status?: string
          trailer_id?: string | null
          vehicle_id?: string | null
        }
        Update: {
          area?: string
          company_id?: string
          description?: string
          driver_id?: string | null
          event_id?: string | null
          id?: string
          inspection_id?: string | null
          odometer_km?: number | null
          photo_path?: string | null
          record_id?: string | null
          reported_at?: string
          reported_by?: string | null
          resolution_note?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          severity?: string
          status?: string
          trailer_id?: string | null
          vehicle_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_defects_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_defects_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_defects_inspection_id_fkey"
            columns: ["inspection_id"]
            isOneToOne: false
            referencedRelation: "vehicle_inspections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_defects_record_id_fkey"
            columns: ["record_id"]
            isOneToOne: false
            referencedRelation: "maintenance_records"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_defects_trailer_id_fkey"
            columns: ["trailer_id"]
            isOneToOne: false
            referencedRelation: "trailers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_defects_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicle_downtime: {
        Row: {
          company_id: string
          created_at: string
          created_by: string | null
          defect_id: string | null
          due_on: string | null
          end_kind: string | null
          end_note: string | null
          ended_at: string | null
          ended_by: string | null
          ends_on: string | null
          id: string
          item_id: string | null
          note: string | null
          reason: string
          starts_on: string
          trailer_id: string | null
          vehicle_id: string | null
        }
        Insert: {
          company_id: string
          created_at?: string
          created_by?: string | null
          defect_id?: string | null
          due_on?: string | null
          end_kind?: string | null
          end_note?: string | null
          ended_at?: string | null
          ended_by?: string | null
          ends_on?: string | null
          id?: string
          item_id?: string | null
          note?: string | null
          reason: string
          starts_on?: string
          trailer_id?: string | null
          vehicle_id?: string | null
        }
        Update: {
          company_id?: string
          created_at?: string
          created_by?: string | null
          defect_id?: string | null
          due_on?: string | null
          end_kind?: string | null
          end_note?: string | null
          ended_at?: string | null
          ended_by?: string | null
          ends_on?: string | null
          id?: string
          item_id?: string | null
          note?: string | null
          reason?: string
          starts_on?: string
          trailer_id?: string | null
          vehicle_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_downtime_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_downtime_defect_id_fkey"
            columns: ["defect_id"]
            isOneToOne: false
            referencedRelation: "vehicle_defects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_downtime_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "maintenance_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_downtime_trailer_id_fkey"
            columns: ["trailer_id"]
            isOneToOne: false
            referencedRelation: "trailers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_downtime_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicle_drivers: {
        Row: {
          assigned_by: string | null
          created_at: string
          driver_id: string
          during: unknown
          id: number
          vehicle_id: string
        }
        Insert: {
          assigned_by?: string | null
          created_at?: string
          driver_id: string
          during: unknown
          id?: never
          vehicle_id: string
        }
        Update: {
          assigned_by?: string | null
          created_at?: string
          driver_id?: string
          during?: unknown
          id?: never
          vehicle_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_drivers_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_drivers_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicle_events: {
        Row: {
          actor_id: string | null
          created_at: string
          from_access: Database["public"]["Enums"]["vehicle_access"] | null
          id: number
          note: string | null
          to_access: Database["public"]["Enums"]["vehicle_access"]
          vehicle_id: string
        }
        Insert: {
          actor_id?: string | null
          created_at?: string
          from_access?: Database["public"]["Enums"]["vehicle_access"] | null
          id?: never
          note?: string | null
          to_access: Database["public"]["Enums"]["vehicle_access"]
          vehicle_id: string
        }
        Update: {
          actor_id?: string | null
          created_at?: string
          from_access?: Database["public"]["Enums"]["vehicle_access"] | null
          id?: never
          note?: string | null
          to_access?: Database["public"]["Enums"]["vehicle_access"]
          vehicle_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_events_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicle_finance: {
        Row: {
          company_id: string
          currency: string
          financing: string
          insurance_cents_year: number | null
          kasko_cents_year: number | null
          monthly_payment_cents: number | null
          other_fixed_cents_month: number | null
          payments_until: string | null
          purchase_price_cents: number | null
          purchased_on: string | null
          residual_cents: number | null
          tax_cents_year: number | null
          updated_at: string
          updated_by: string | null
          useful_life_months: number
          vehicle_id: string
        }
        Insert: {
          company_id: string
          currency: string
          financing?: string
          insurance_cents_year?: number | null
          kasko_cents_year?: number | null
          monthly_payment_cents?: number | null
          other_fixed_cents_month?: number | null
          payments_until?: string | null
          purchase_price_cents?: number | null
          purchased_on?: string | null
          residual_cents?: number | null
          tax_cents_year?: number | null
          updated_at?: string
          updated_by?: string | null
          useful_life_months?: number
          vehicle_id: string
        }
        Update: {
          company_id?: string
          currency?: string
          financing?: string
          insurance_cents_year?: number | null
          kasko_cents_year?: number | null
          monthly_payment_cents?: number | null
          other_fixed_cents_month?: number | null
          payments_until?: string | null
          purchase_price_cents?: number | null
          purchased_on?: string | null
          residual_cents?: number | null
          tax_cents_year?: number | null
          updated_at?: string
          updated_by?: string | null
          useful_life_months?: number
          vehicle_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_finance_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_finance_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: true
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicle_inspections: {
        Row: {
          company_id: string
          created_at: string
          defects: number
          driver_id: string | null
          event_id: string | null
          id: string
          inspected_at: string
          inspected_by: string | null
          odometer_km: number | null
          results: Json
          vehicle_id: string
        }
        Insert: {
          company_id: string
          created_at?: string
          defects?: number
          driver_id?: string | null
          event_id?: string | null
          id?: string
          inspected_at?: string
          inspected_by?: string | null
          odometer_km?: number | null
          results: Json
          vehicle_id: string
        }
        Update: {
          company_id?: string
          created_at?: string
          defects?: number
          driver_id?: string | null
          event_id?: string | null
          id?: string
          inspected_at?: string
          inspected_by?: string | null
          odometer_km?: number | null
          results?: Json
          vehicle_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_inspections_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_inspections_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_inspections_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicles: {
        Row: {
          installment_deal_id: string | null
          installment_role: string | null
          access: Database["public"]["Enums"]["vehicle_access"]
          adr: boolean
          approved_at: string | null
          axles: number
          base_city: string
          base_country: string | null
          base_lat: number | null
          base_lon: number | null
          body_type: Database["public"]["Enums"]["body_type"] | null
          body_volume_m3: number | null
          cab_color: string | null
          company_id: string
          company_kind: Database["public"]["Enums"]["party_role"]
          container_feet: number[]
          coupling_distance_m: number | null
          created_at: string
          driver_name: string | null
          euro_class: Database["public"]["Enums"]["euro_class"]
          gross_max_kg: number | null
          id: string
          inner_height_m: number | null
          inner_length_m: number | null
          inner_width_m: number | null
          languages: string[]
          ldm: number | null
          loading: string[]
          make: string
          payload_kg: number | null
          plate: string
          reefer: boolean
          reefer_inspection_until: string | null
          rejected_at: string | null
          rejection_reason: string | null
          side_loading: boolean
          submitted_at: string | null
          tail_lift: boolean
          tare_kg: number | null
          updated_at: string
          vehicle_class: Database["public"]["Enums"]["vehicle_class"]
          whatsapp: string | null
        }
        Insert: {
          installment_deal_id?: string | null
          installment_role?: string | null
          access?: Database["public"]["Enums"]["vehicle_access"]
          adr?: boolean
          approved_at?: string | null
          axles: number
          base_city: string
          base_country?: string | null
          base_lat?: number | null
          base_lon?: number | null
          body_type?: Database["public"]["Enums"]["body_type"] | null
          body_volume_m3?: number | null
          cab_color?: string | null
          company_id: string
          company_kind?: Database["public"]["Enums"]["party_role"]
          container_feet?: number[]
          coupling_distance_m?: number | null
          created_at?: string
          driver_name?: string | null
          euro_class: Database["public"]["Enums"]["euro_class"]
          gross_max_kg?: number | null
          id?: string
          inner_height_m?: number | null
          inner_length_m?: number | null
          inner_width_m?: number | null
          languages?: string[]
          ldm?: number | null
          loading?: string[]
          make: string
          payload_kg?: number | null
          plate: string
          reefer?: boolean
          reefer_inspection_until?: string | null
          rejected_at?: string | null
          rejection_reason?: string | null
          side_loading?: boolean
          submitted_at?: string | null
          tail_lift?: boolean
          tare_kg?: number | null
          updated_at?: string
          vehicle_class?: Database["public"]["Enums"]["vehicle_class"]
          whatsapp?: string | null
        }
        Update: {
          installment_deal_id?: string | null
          installment_role?: string | null
          access?: Database["public"]["Enums"]["vehicle_access"]
          adr?: boolean
          approved_at?: string | null
          axles?: number
          base_city?: string
          base_country?: string | null
          base_lat?: number | null
          base_lon?: number | null
          body_type?: Database["public"]["Enums"]["body_type"] | null
          body_volume_m3?: number | null
          cab_color?: string | null
          company_id?: string
          company_kind?: Database["public"]["Enums"]["party_role"]
          container_feet?: number[]
          coupling_distance_m?: number | null
          created_at?: string
          driver_name?: string | null
          euro_class?: Database["public"]["Enums"]["euro_class"]
          gross_max_kg?: number | null
          id?: string
          inner_height_m?: number | null
          inner_length_m?: number | null
          inner_width_m?: number | null
          languages?: string[]
          ldm?: number | null
          loading?: string[]
          make?: string
          payload_kg?: number | null
          plate?: string
          reefer?: boolean
          reefer_inspection_until?: string | null
          rejected_at?: string | null
          rejection_reason?: string | null
          side_loading?: boolean
          submitted_at?: string | null
          tail_lift?: boolean
          tare_kg?: number | null
          updated_at?: string
          vehicle_class?: Database["public"]["Enums"]["vehicle_class"]
          whatsapp?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "vehicles_company_fk"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      verification_documents: {
        Row: {
          company_id: string
          created_at: string
          file_name: string
          id: string
          issued_on: string
          items: string[]
          mime_type: string
          reviewed_at: string | null
          size_bytes: number
          source: string
          storage_path: string
          uploaded_by: string | null
          valid_until: string
        }
        Insert: {
          company_id: string
          created_at?: string
          file_name: string
          id?: string
          issued_on: string
          items: string[]
          mime_type: string
          reviewed_at?: string | null
          size_bytes: number
          source?: string
          storage_path: string
          uploaded_by?: string | null
          valid_until: string
        }
        Update: {
          company_id?: string
          created_at?: string
          file_name?: string
          id?: string
          issued_on?: string
          items?: string[]
          mime_type?: string
          reviewed_at?: string | null
          size_bytes?: number
          source?: string
          storage_path?: string
          uploaded_by?: string | null
          valid_until?: string
        }
        Relationships: [
          {
            foreignKeyName: "verification_documents_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      verification_grants: {
        Row: {
          company_id: string
          granted_at: string
          granted_by: string | null
          note: string | null
          revoke_note: string | null
          revoked_at: string | null
          revoked_by: string | null
        }
        Insert: {
          company_id: string
          granted_at?: string
          granted_by?: string | null
          note?: string | null
          revoke_note?: string | null
          revoked_at?: string | null
          revoked_by?: string | null
        }
        Update: {
          company_id?: string
          granted_at?: string
          granted_by?: string | null
          note?: string | null
          revoke_note?: string | null
          revoked_at?: string | null
          revoked_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "verification_grants_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: true
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      verification_reminders: {
        Row: {
          company_id: string
          item: string
          sent_at: string
          valid_until: string
        }
        Insert: {
          company_id: string
          item: string
          sent_at?: string
          valid_until: string
        }
        Update: {
          company_id?: string
          item?: string
          sent_at?: string
          valid_until?: string
        }
        Relationships: [
          {
            foreignKeyName: "verification_reminders_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      verification_shares: {
        Row: {
          company_id: string
          created_at: string
          created_by: string | null
          expires_at: string | null
          id: string
          label: string | null
          revoked_at: string | null
          token: string
        }
        Insert: {
          company_id: string
          created_at?: string
          created_by?: string | null
          expires_at?: string | null
          id?: string
          label?: string | null
          revoked_at?: string | null
          token: string
        }
        Update: {
          company_id?: string
          created_at?: string
          created_by?: string | null
          expires_at?: string | null
          id?: string
          label?: string | null
          revoked_at?: string | null
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "verification_shares_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      weekly_reports: {
        Row: {
          bytes: number | null
          commission_bps: number | null
          commission_cents: number | null
          company_id: string | null
          due_date: string | null
          emailed_at: string | null
          file_path: string
          generated_at: string
          gross_cents: number
          id: string
          kind: Database["public"]["Enums"]["report_kind"]
          orders_count: number
          payout_cents: number | null
          role: Database["public"]["Enums"]["party_role"]
          vat_bps: number
          week: string
        }
        Insert: {
          bytes?: number | null
          commission_bps?: number | null
          commission_cents?: number | null
          company_id?: string | null
          due_date?: string | null
          emailed_at?: string | null
          file_path: string
          generated_at?: string
          gross_cents?: number
          id?: string
          kind?: Database["public"]["Enums"]["report_kind"]
          orders_count?: number
          payout_cents?: number | null
          role: Database["public"]["Enums"]["party_role"]
          vat_bps: number
          week: string
        }
        Update: {
          bytes?: number | null
          commission_bps?: number | null
          commission_cents?: number | null
          company_id?: string | null
          due_date?: string | null
          emailed_at?: string | null
          file_path?: string
          generated_at?: string
          gross_cents?: number
          id?: string
          kind?: Database["public"]["Enums"]["report_kind"]
          orders_count?: number
          payout_cents?: number | null
          role?: Database["public"]["Enums"]["party_role"]
          vat_bps?: number
          week?: string
        }
        Relationships: [
          {
            foreignKeyName: "weekly_reports_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      weigh_tickets: {
        Row: {
          company_id: string
          created_at: string
          driver_id: string | null
          id: string
          job_id: string
          load_id: string | null
          mime_type: string
          reading: Json | null
          reading_status: string
          sha256: string
          size_bytes: number
          storage_path: string
          ticket_no: string | null
          uploaded_by: string | null
        }
        Insert: {
          company_id: string
          created_at?: string
          driver_id?: string | null
          id?: string
          job_id: string
          load_id?: string | null
          mime_type: string
          reading?: Json | null
          reading_status: string
          sha256: string
          size_bytes: number
          storage_path: string
          ticket_no?: string | null
          uploaded_by?: string | null
        }
        Update: {
          company_id?: string
          created_at?: string
          driver_id?: string | null
          id?: string
          job_id?: string
          load_id?: string | null
          mime_type?: string
          reading?: Json | null
          reading_status?: string
          sha256?: string
          size_bytes?: number
          storage_path?: string
          ticket_no?: string | null
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "weigh_tickets_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "weigh_tickets_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "weigh_tickets_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "site_jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "weigh_tickets_load_id_fkey"
            columns: ["load_id"]
            isOneToOne: false
            referencedRelation: "site_loads"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      incident_feed: {
        Row: {
          fingerprint: string | null
          first_seen: string | null
          id: number | null
          kind: string | null
          last_seen: string | null
          message: string | null
          path: string | null
          seen_count: number | null
          severity: Database["public"]["Enums"]["incident_severity"] | null
          source: string | null
          sqlstate: string | null
          status: Database["public"]["Enums"]["incident_status"] | null
        }
        Insert: {
          fingerprint?: string | null
          first_seen?: string | null
          id?: number | null
          kind?: string | null
          last_seen?: string | null
          message?: string | null
          path?: string | null
          seen_count?: number | null
          severity?: Database["public"]["Enums"]["incident_severity"] | null
          source?: string | null
          sqlstate?: string | null
          status?: Database["public"]["Enums"]["incident_status"] | null
        }
        Update: {
          fingerprint?: string | null
          first_seen?: string | null
          id?: number | null
          kind?: string | null
          last_seen?: string | null
          message?: string | null
          path?: string | null
          seen_count?: number | null
          severity?: Database["public"]["Enums"]["incident_severity"] | null
          source?: string | null
          sqlstate?: string | null
          status?: Database["public"]["Enums"]["incident_status"] | null
        }
        Relationships: []
      }
    }
    Functions: {
      admin_issue_subscription_credit_note: {
        Args: { p_cancel_plan?: boolean; p_fee_id: string; p_last_day?: string; p_months?: number; p_net_cents: number; p_reason: string }
        Returns: string
      }
      admin_set_closure_request: {
        Args: { p_id: string; p_note?: string; p_status: string }
        Returns: undefined
      }
      admin_set_credit_note_refunded: {
        Args: { p_id: string; p_refunded_on: string | null }
        Returns: undefined
      }
      admin_place_suggestion_publish: {
        Args: { p_country?: string; p_id: string; p_name?: string }
        Returns: string | null
      }
      admin_place_suggestion_decide: {
        Args: { p_duplicate_of?: string; p_id: string; p_note?: string; p_status: string }
        Returns: boolean
      }
      driver_place_suggest: {
        Args: {
          p_kind: string
          p_lat?: number
          p_lon?: number
          p_payload: Json
          p_photo_path?: string
          p_place_id?: string
        }
        Returns: string
      }
      admin_set_reconciled: {
        Args: { p_done: boolean; p_month: string; p_note?: string }
        Returns: undefined
      }
      cancel_company_closure: {
        Args: { p_id: string }
        Returns: undefined
      }
      partner_refund_lines: {
        Args: { p_partner_id?: string }
        Returns: {
          company_id: string
          credit_note_id: string
          fee_id: string
          kind: string
          month: string
          net_cents: number
          recorded_on: string
        }[]
      }
      request_company_closure: {
        Args: { p_last_day: string | null; p_reason: string | null }
        Returns: string
      }
      admin_set_accounting_integration_status: {
        Args: { p_id: string; p_note: string; p_status: string }
        Returns: {
          company_id: string
          previous_status: string
        }[]
      }
      request_accounting_integration: {
        Args: {
          p_comment: string
          p_contact_email: string
          p_contact_name: string
          p_program: string
          p_program_other: string
          p_scopes: string[]
        }
        Returns: string
      }
      join_country_waitlist: {
        Args: {
          p_comment: string
          p_company_name: string
          p_contact_name: string
          p_country: string
          p_email: string
          p_email_hash: string
          p_ip_hash: string
          p_locale: string
          p_partner_code: string
          p_phone: string
          p_role: string
          p_vehicles: number | null
        }
        Returns: {
          entry_id: string | null
          outcome: string
        }[]
      }
      admin_set_country_waitlist_status: {
        Args: { p_id: string; p_status: string }
        Returns: string | null
      }
      admin_remove_country_waitlist: {
        Args: { p_id: string }
        Returns: boolean
      }
      prune_country_waitlist: { Args: never; Returns: number }
      abandon_order: {
        Args: { p_order_id: string; p_reason?: string }
        Returns: {
          assigned_company_id: string | null
          assigned_driver_id: string | null
          assigned_trailer_id: string | null
          assigned_vehicle_id: string | null
          billing: Database["public"]["Enums"]["billing_status"]
          chosen_offer_id: string | null
          closed_at: string | null
          comment: string | null
          commission_bps: number | null
          container_feet: number | null
          contract_party: Database["public"]["Enums"]["contract_party"]
          created_at: string
          created_by: string | null
          currency: string
          deadline_at: string | null
          desk_contract: Database["public"]["Enums"]["contract_party"]
          dispatch_mode: Database["public"]["Enums"]["dispatch_mode"]
          distance_auto_km: number | null
          distance_km: number | null
          distance_source: Database["public"]["Enums"]["distance_source"]
          group_released_at: string | null
          group_until: string | null
          group_vehicle_ids: string[] | null
          haul_kind: Database["public"]["Enums"]["haul_kind"]
          id: string
          invoice_ref: string | null
          invoiced_at: string | null
          ldm: number | null
          material_code: string | null
          order_type: Database["public"]["Enums"]["order_type"]
          paid_at: string | null
          planned_qty: number | null
          planned_volume_m3: number | null
          pricing_mode: string
          published_at: string | null
          rate_cents: number | null
          rate_per_km_cents: number | null
          ref: string
          required_body: string | null
          required_loading: string[]
          route_bounds: Json | null
          route_computed_at: string | null
          route_fingerprint: string | null
          route_geometry: string | null
          semi_features: string[]
          settled_at: string | null
          shipper_company_id: string
          shipper_company_kind: Database["public"]["Enums"]["party_role"]
          shipper_fee_bps: number | null
          shipper_ref: string | null
          site_pricing: Database["public"]["Enums"]["site_pricing"] | null
          site_rate_cents: number | null
          status: Database["public"]["Enums"]["order_status"]
          terms_document_id: string | null
          tipper_config: string | null
          track_token: string | null
          trailer: string | null
          trailer_plate: string | null
          updated_at: string
          waiting: Json
          waiting_cents: number
        }
        SetofOptions: {
          from: "*"
          to: "orders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      accept_legal: { Args: { p_source?: string }; Returns: number }
      acknowledge_amendments: { Args: { p_order_id: string }; Returns: number }
      activate_company: {
        Args: { p_company_id: string }
        Returns: {
          activated_at: string | null
          approved_at: string | null
          bic: string | null
          billing_city: string | null
          billing_country: string | null
          billing_email: string | null
          billing_postal_code: string | null
          billing_reference: string | null
          billing_street: string | null
          business_id: string
          client_of: string | null
          contact_email: string
          country: string
          created_at: string
          currency: string
          einvoice_operator: string | null
          einvoice_ovt: string | null
          freeze_reason: string | null
          frozen_at: string | null
          frozen_by: string | null
          iban: string | null
          id: string
          is_test: boolean
          kind: Database["public"]["Enums"]["party_role"]
          language: string
          legal_city: string | null
          legal_country: string | null
          legal_name: string | null
          legal_postal_code: string | null
          legal_street: string | null
          name: string
          partnership: Database["public"]["Enums"]["partnership_mode"] | null
          pending_partnership:
            | Database["public"]["Enums"]["partnership_mode"]
            | null
          pending_partnership_from: string | null
          registry_check: Json | null
          rejected_at: string | null
          rejection_reason: string | null
          shipper_role: Database["public"]["Enums"]["shipper_role"]
          status: Database["public"]["Enums"]["company_status"]
          subscription_fees_from: string | null
          updated_at: string
          vat_number: string | null
          waste_registrations: Json
        }
        SetofOptions: {
          from: "*"
          to: "companies"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      activate_legal_version: {
        Args: { p_document_id: string }
        Returns: {
          activated_at: string | null
          created_at: string
          effective_from: string
          id: string
          kind: Database["public"]["Enums"]["legal_kind"]
          status: Database["public"]["Enums"]["legal_status"]
          version: number
        }
        SetofOptions: {
          from: "*"
          to: "legal_documents"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      active_legal_document: {
        Args: { p_kind: Database["public"]["Enums"]["legal_kind"] }
        Returns: string
      }
      add_stop: {
        Args: { p_before_stop_id: string; p_stop: Json }
        Returns: {
          acknowledged_at: string | null
          acknowledged_by: string | null
          actor_company_id: string | null
          actor_id: string | null
          actor_name: string | null
          actor_side: string | null
          changes: Json
          created_at: string
          driver_seen_at: string | null
          id: number
          kind: Database["public"]["Enums"]["amendment_kind"]
          order_id: string
          proposal_status: string | null
          reason: string | null
          stop_id: string | null
          stop_label: string | null
          stop_role: Database["public"]["Enums"]["stop_role"] | null
        }
        SetofOptions: {
          from: "*"
          to: "order_amendments"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_company_orders: {
        Args: { p_company_id: string }
        Returns: {
          as_carrier: number
          as_shipper: number
        }[]
      }
      admin_disposable_orders: {
        Args: { p_limit?: number }
        Returns: {
          created_at: string
          distance_km: number
          id: string
          rate_cents: number
          ref: string
          shipper_name: string
          status: Database["public"]["Enums"]["order_status"]
        }[]
      }
      admin_lane_demand: {
        Args: never
        Returns: {
          companies: number
          from_city: string
          haul_kind: Database["public"]["Enums"]["haul_kind"]
          hits_30d: number
          last_created: string
          to_city: string
          watches: number
        }[]
      }
      admin_orders_without_offers: {
        Args: never
        Returns: {
          distance_km: number
          finish_city: string
          haul_kind: Database["public"]["Enums"]["haul_kind"]
          id: string
          is_test: boolean
          minutes_open: number
          pickup_city: string
          published_at: string
          rate_cents: number
          ref: string
          shipper_name: string
        }[]
      }
      agent_ask_operator: {
        Args: {
          p_conversation_id: string
          p_question: string
          p_subject?: string
          p_token: string
        }
        Returns: Json
      }
      agent_claim: {
        Args: { p_conversation_id: string; p_ref: string; p_token: string }
        Returns: {
          amount_eur: number
          carrier_name: string
          created_at: string
          description: string
          filed_by: string
          filed_by_you: boolean
          forwarded_to_counterparty_at: string
          kind: Database["public"]["Enums"]["claim_kind"]
          last_operator_message: string
          messages_count: number
          order_ref: string
          ref: string
          resolution: string
          resolved_at: string
          shipper_name: string
          status: Database["public"]["Enums"]["claim_status"]
        }[]
      }
      agent_company_money: {
        Args: { p_conversation_id: string; p_token: string; p_weeks?: number }
        Returns: {
          commission_cents: number
          gross_cents: number
          orders_count: number
          payout_cents: number
          week: string
        }[]
      }
      agent_legal_clause: {
        Args: {
          p_conversation_id: string
          p_kind?: Database["public"]["Enums"]["legal_kind"]
          p_locale?: string
          p_number: string
          p_token: string
        }
        Returns: {
          body: string
          number: string
          section_title: string
          title: string
          version: number
        }[]
      }
      agent_legal_search: {
        Args: {
          p_conversation_id: string
          p_locale?: string
          p_query: string
          p_token: string
        }
        Returns: {
          body: string
          hits: number
          kind: Database["public"]["Enums"]["legal_kind"]
          number: string
          section_title: string
          version: number
        }[]
      }
      agent_order_by_ref: {
        Args: { p_conversation_id: string; p_ref: string; p_token: string }
        Returns: {
          closed_at: string
          container_feet: number
          counterparty: string
          distance_km: number
          haul_kind: Database["public"]["Enums"]["haul_kind"]
          order_type: Database["public"]["Enums"]["order_type"]
          payout_due: string
          payout_period_start: string
          published_at: string
          rate_cents: number
          ref: string
          status: Database["public"]["Enums"]["order_status"]
          trailer: string
          trailer_plate: string
        }[]
      }
      agent_payout_schedule: {
        Args: { p_conversation_id: string; p_periods?: number; p_token: string }
        Returns: {
          days_left: number
          gross_cents: number
          invoice_due: string
          orders_count: number
          payout_cents: number
          payout_due: string
          period_end: string
          period_start: string
        }[]
      }
      agent_place_guide: {
        Args: {
          p_conversation_id: string
          p_locale?: string
          p_query: string
          p_token: string
        }
        Returns: {
          body: string
          place_key: string
          title: string
        }[]
      }
      agent_privileges: {
        Args: never
        Returns: {
          object: string
          privilege: string
        }[]
      }
      agent_sql: {
        Args: {
          p_conversation_id: string
          p_limit?: number
          p_query: string
          p_token: string
        }
        Returns: Json
      }
      agent_trip_documents: {
        Args: { p_conversation_id: string; p_ref: string; p_token: string }
        Returns: {
          kind: Database["public"]["Enums"]["trip_document_kind"]
          ref: string
          uploaded_at: string
        }[]
      }
      agent_trip_status: {
        Args: { p_conversation_id: string; p_ref: string; p_token: string }
        Returns: {
          city: string
          completed_at: string
          damage: string
          place_name: string
          ref: string
          scheduled_date: string
          scheduled_time: string
          sequence: number
          status: Database["public"]["Enums"]["order_status"]
          stop_role: Database["public"]["Enums"]["stop_role"]
        }[]
      }
      amend_stop: {
        Args: { p_patch: Json; p_stop_id: string }
        Returns: {
          acknowledged_at: string | null
          acknowledged_by: string | null
          actor_company_id: string | null
          actor_id: string | null
          actor_name: string | null
          actor_side: string | null
          changes: Json
          created_at: string
          driver_seen_at: string | null
          id: number
          kind: Database["public"]["Enums"]["amendment_kind"]
          order_id: string
          proposal_status: string | null
          reason: string | null
          stop_id: string | null
          stop_label: string | null
          stop_role: Database["public"]["Enums"]["stop_role"] | null
        }
        SetofOptions: {
          from: "*"
          to: "order_amendments"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      annotate_amendment: {
        Args: { p_id: number; p_reason: string }
        Returns: undefined
      }
      api_authenticate: {
        Args: { p_hash: string }
        Returns: {
          company_id: string
          is_test: boolean
          key_id: string
          limited: boolean
          scope: Database["public"]["Enums"]["api_scope"]
          user_id: string
        }[]
      }
      api_create_order: {
        Args: { p_key_id: string; p_order: Json; p_stops: Json }
        Returns: {
          id: string
          ref: string
        }[]
      }
      api_key_create: {
        Args: {
          p_hash: string
          p_name: string
          p_prefix: string
          p_scope: Database["public"]["Enums"]["api_scope"]
        }
        Returns: string
      }
      api_key_revoke: { Args: { p_id: string }; Returns: undefined }
      api_known_vehicles: {
        Args: { p_key_id: string }
        Returns: {
          available: boolean
          axles: number
          busy: boolean
          carrier_name: string
          container_feet: number[]
          direct_billing: boolean
          driver_name: string
          euro_class: string
          last_trip_at: string
          ldm: number
          make: string
          payload_kg: number
          plate: string
          rating: number
          trips: number
          vehicle_class: string
          vehicle_id: string
        }[]
      }
      api_log: {
        Args: {
          p_duration_ms: number
          p_key_id: string
          p_method: string
          p_path: string
          p_status: number
        }
        Returns: undefined
      }
      api_order_action: {
        Args: { p_action: string; p_args: Json; p_key_id: string }
        Returns: Json
      }
      api_order_offers: {
        Args: { p_key_id: string; p_order_ids: string[] }
        Returns: {
          axles: number
          base_city: string
          created_at: string
          driver_name: string
          euro_class: string
          is_assigned: boolean
          is_chosen: boolean
          languages: string[]
          make: string
          offer_id: string
          order_id: string
          plate: string
          rating: number
          variant_no: number
        }[]
      }
      api_order_vehicles: {
        Args: { p_key_id: string; p_order_ids: string[] }
        Returns: {
          axles: number
          driver_name: string
          euro_class: string
          languages: string[]
          make: string
          order_id: string
          plate: string
          rating: number
        }[]
      }
      api_webhook_claim: {
        Args: { p_limit?: number }
        Returns: {
          attempts: number
          created_at: string
          event: string
          id: string
          payload: Json
          secret: string
          url: string
        }[]
      }
      api_webhook_create: {
        Args: { p_events: string[]; p_secret: string; p_url: string }
        Returns: string
      }
      api_webhook_delete: { Args: { p_id: string }; Returns: undefined }
      api_webhook_ping: { Args: { p_id: string }; Returns: undefined }
      api_webhook_report: {
        Args: { p_error: string; p_id: string; p_ok: boolean; p_status: number }
        Returns: undefined
      }
      api_withdraw_order: {
        Args: { p_key_id: string; p_reason?: string; p_ref: string }
        Returns: undefined
      }
      apply_carrier_fees: {
        Args: {
          p_available_cents: number
          p_company_id: string
          p_period_start: string
        }
        Returns: {
          active_vehicles: number
          amount_cents: number
          kind: string
          month: string
          unit_cents: number
          vat_bps: number
        }[]
      }
      apply_pending_partnerships: { Args: never; Returns: number }
      apply_route_distance: { Args: { p_order_id: string }; Returns: string }
      archive_driver: { Args: { p_driver_id: string }; Returns: undefined }
      ask_order_status: {
        Args: { p_body?: string; p_kind: string; p_order_id: string }
        Returns: Json
      }
      assign_vehicle_driver: {
        Args: { p_driver_id: string; p_vehicle_id: string }
        Returns: undefined
      }
      attach_to_claim: {
        Args: {
          p_claim_id: string
          p_file_name: string
          p_mime_type: string
          p_note?: string
          p_size_bytes: number
          p_storage_path: string
        }
        Returns: string
      }
      auth_throttle_hit: {
        Args: { p_key_hash: string; p_limit: number; p_window_seconds: number }
        Returns: boolean
      }
      backhaul_suggestions: {
        Args: { p_radius_km?: number }
        Returns: {
          after_ref: string
          deadhead_km: number
          desk_contract: Database["public"]["Enums"]["contract_party"]
          distance_km: number
          finish_city: string
          free_city: string
          free_date: string
          free_source: string
          free_time: string
          haul_kind: Database["public"]["Enums"]["haul_kind"]
          order_id: string
          pickup_city: string
          pickup_date: string
          pickup_time: string
          plate: string
          rate_cents: number
          ref: string
          total_count: number
          toward_home: boolean
          vehicle_id: string
        }[]
      }
      bank_change_marks: {
        Args: { p_company_ids: string[] }
        Returns: {
          changed_at: string
          company_id: string
        }[]
      }
      billing_overview: {
        Args: never
        Returns: {
          billing: Database["public"]["Enums"]["billing_status"]
          carrier_bic: string
          carrier_business_id: string
          carrier_country: string
          carrier_iban: string
          carrier_id: string
          carrier_name: string
          closed_at: string
          commission_cents: number
          id: string
          invoice_due: string
          invoice_ref: string
          invoiced_at: string
          paid_at: string
          payout_cents: number
          payout_due: string
          period_end: string
          period_start: string
          rate_cents: number
          ref: string
          route_from: string
          route_to: string
          settled_at: string
          shipper_billing_email: string
          shipper_business_id: string
          shipper_country: string
          shipper_fee_cents: number
          shipper_id: string
          shipper_name: string
          shipper_ref: string
        }[]
      }
      billing_queue: {
        Args: { p_limit?: number }
        Returns: {
          billing: Database["public"]["Enums"]["billing_status"]
          carrier_name: string
          closed_at: string
          commission_bps: number
          id: string
          invoice_ref: string
          rate_cents: number
          ref: string
          shipper_name: string
        }[]
      }
      cancel_order: {
        Args: { p_order_id: string }
        Returns: {
          assigned_company_id: string | null
          assigned_driver_id: string | null
          assigned_trailer_id: string | null
          assigned_vehicle_id: string | null
          billing: Database["public"]["Enums"]["billing_status"]
          chosen_offer_id: string | null
          closed_at: string | null
          comment: string | null
          commission_bps: number | null
          container_feet: number | null
          contract_party: Database["public"]["Enums"]["contract_party"]
          created_at: string
          created_by: string | null
          currency: string
          deadline_at: string | null
          desk_contract: Database["public"]["Enums"]["contract_party"]
          dispatch_mode: Database["public"]["Enums"]["dispatch_mode"]
          distance_auto_km: number | null
          distance_km: number | null
          distance_source: Database["public"]["Enums"]["distance_source"]
          group_released_at: string | null
          group_until: string | null
          group_vehicle_ids: string[] | null
          haul_kind: Database["public"]["Enums"]["haul_kind"]
          id: string
          invoice_ref: string | null
          invoiced_at: string | null
          ldm: number | null
          material_code: string | null
          order_type: Database["public"]["Enums"]["order_type"]
          paid_at: string | null
          planned_qty: number | null
          planned_volume_m3: number | null
          pricing_mode: string
          published_at: string | null
          rate_cents: number | null
          rate_per_km_cents: number | null
          ref: string
          required_body: string | null
          required_loading: string[]
          route_bounds: Json | null
          route_computed_at: string | null
          route_fingerprint: string | null
          route_geometry: string | null
          semi_features: string[]
          settled_at: string | null
          shipper_company_id: string
          shipper_company_kind: Database["public"]["Enums"]["party_role"]
          shipper_fee_bps: number | null
          shipper_ref: string | null
          site_pricing: Database["public"]["Enums"]["site_pricing"] | null
          site_rate_cents: number | null
          status: Database["public"]["Enums"]["order_status"]
          terms_document_id: string | null
          tipper_config: string | null
          track_token: string | null
          trailer: string | null
          trailer_plate: string | null
          updated_at: string
          waiting: Json
          waiting_cents: number
        }
        SetofOptions: {
          from: "*"
          to: "orders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      capacity_expire: { Args: never; Returns: number }
      capacity_fleet_trips: { Args: never; Returns: Json }
      capacity_fleet_trips_for: {
        Args: { p_company_ids: string[] }
        Returns: Json
      }
      capacity_offers_search: {
        Args: {
          p_city?: string
          p_country?: string
          p_date_from?: string
          p_date_to?: string
        }
        Returns: {
          available_from: string
          available_to: string
          body: string
          cabotage_ops: number
          carrier_country: string
          carrier_name: string
          free_kg: number
          free_ldm: number
          free_pallets: number
          from_city: string
          from_country: string
          my_pending: number
          offer_id: string
          to_city: string
          to_country: string
          vehicle_class: Database["public"]["Enums"]["vehicle_class"]
          verified: boolean
        }[]
      }
      capacity_request_cancel: {
        Args: { p_request_id: string }
        Returns: undefined
      }
      capacity_request_create: {
        Args: {
          p_date_from?: string
          p_date_to?: string
          p_description?: string
          p_offer_id: string
          p_order_id: string
          p_pallets?: number
          p_price_cents: number
        }
        Returns: string
      }
      capacity_request_decide: {
        Args: { p_accept: boolean; p_reason?: string; p_request_id: string }
        Returns: string
      }
      capacity_requests_for_carrier: {
        Args: never
        Returns: {
          cabotage_ops: number
          created_at: string
          created_order_id: string
          currency: string
          date_from: string
          date_to: string
          description: string
          from_city: string
          from_country: string
          ldm: number
          offer_id: string
          pallets: number
          price_cents: number
          request_id: string
          shipper_name: string
          shipper_verified: boolean
          status: string
          to_city: string
          to_country: string
          weight_kg: number
        }[]
      }
      capacity_requests_for_shipper: {
        Args: never
        Returns: {
          cabotage_ops: number
          carrier_name: string
          created_at: string
          currency: string
          date_from: string
          date_to: string
          decline_reason: string
          from_city: string
          offer_id: string
          order_id: string
          order_ref: string
          price_cents: number
          request_id: string
          status: string
          to_city: string
        }[]
      }
      capacity_suggestions: {
        Args: { p_order_ids: string[] }
        Returns: {
          available_from: string
          available_to: string
          body: string
          cabotage_ops: number
          carrier_name: string
          detour_km: number
          free_kg: number
          free_ldm: number
          free_pallets: number
          from_city: string
          my_pending: number
          offer_id: string
          order_id: string
          to_city: string
          vehicle_class: Database["public"]["Enums"]["vehicle_class"]
          verified: boolean
        }[]
      }
      carrier_annual_plan_create: {
        Args: { p_vehicles: number }
        Returns: string
      }
      carrier_clients: {
        Args: never
        Returns: {
          auto_invoice: boolean
          business_id: string
          contact_email: string
          country: string
          id: string
          last_order_at: string
          name: string
          orders: number
        }[]
      }
      carrier_create_own_order: {
        Args: {
          p_client: Json
          p_order: Json
          p_stops: Json
          p_vehicle_id: string
        }
        Returns: {
          assigned_company_id: string | null
          assigned_driver_id: string | null
          assigned_trailer_id: string | null
          assigned_vehicle_id: string | null
          billing: Database["public"]["Enums"]["billing_status"]
          chosen_offer_id: string | null
          closed_at: string | null
          comment: string | null
          commission_bps: number | null
          container_feet: number | null
          contract_party: Database["public"]["Enums"]["contract_party"]
          created_at: string
          created_by: string | null
          currency: string
          deadline_at: string | null
          desk_contract: Database["public"]["Enums"]["contract_party"]
          dispatch_mode: Database["public"]["Enums"]["dispatch_mode"]
          distance_auto_km: number | null
          distance_km: number | null
          distance_source: Database["public"]["Enums"]["distance_source"]
          group_released_at: string | null
          group_until: string | null
          group_vehicle_ids: string[] | null
          haul_kind: Database["public"]["Enums"]["haul_kind"]
          id: string
          invoice_ref: string | null
          invoiced_at: string | null
          ldm: number | null
          material_code: string | null
          order_type: Database["public"]["Enums"]["order_type"]
          paid_at: string | null
          planned_qty: number | null
          planned_volume_m3: number | null
          pricing_mode: string
          published_at: string | null
          rate_cents: number | null
          rate_per_km_cents: number | null
          ref: string
          required_body: string | null
          required_loading: string[]
          route_bounds: Json | null
          route_computed_at: string | null
          route_fingerprint: string | null
          route_geometry: string | null
          semi_features: string[]
          settled_at: string | null
          shipper_company_id: string
          shipper_company_kind: Database["public"]["Enums"]["party_role"]
          shipper_fee_bps: number | null
          shipper_ref: string | null
          site_pricing: Database["public"]["Enums"]["site_pricing"] | null
          site_rate_cents: number | null
          status: Database["public"]["Enums"]["order_status"]
          terms_document_id: string | null
          tipper_config: string | null
          track_token: string | null
          trailer: string | null
          trailer_plate: string | null
          updated_at: string
          waiting: Json
          waiting_cents: number
        }
        SetofOptions: {
          from: "*"
          to: "orders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      carrier_defect_resolve: {
        Args: { p_id: string; p_note?: string; p_status: string }
        Returns: undefined
      }
      carrier_delete_client: {
        Args: { p_client_id: string }
        Returns: undefined
      }
      carrier_downtime_end: {
        Args: { p_id: string; p_note?: string }
        Returns: undefined
      }
      carrier_drivers_push: {
        Args: never
        Returns: {
          devices: number
          driver_id: string
          last_sent_at: string
        }[]
      }
      carrier_fuel_import_confirm: {
        Args: { p_import_id: string; p_rows: Json }
        Returns: Json
      }
      carrier_gps_map_unit: {
        Args: { p_unit_id: string; p_vehicle_id: string }
        Returns: undefined
      }
      carrier_invite_company: {
        Args: {
          p_business_id: string
          p_country?: string
          p_email: string
          p_kind: string
          p_name: string
          p_token_hash: string
        }
        Returns: string
      }
      carrier_invite_shipper: {
        Args: {
          p_business_id: string
          p_email: string
          p_name: string
          p_token_hash: string
        }
        Returns: string
      }
      carrier_maintenance_done: { Args: { p_data: Json }; Returns: string }
      carrier_own_vehicles: {
        Args: never
        Returns: {
          available: boolean
          busy: boolean
          driver_name: string
          plate: string
          vehicle_class: Database["public"]["Enums"]["vehicle_class"]
          vehicle_id: string
        }[]
      }
      carrier_partners: {
        Args: never
        Returns: {
          decided_at: string
          last_route: string
          last_trip_at: string
          shipper_id: string
          shipper_name: string
          status: Database["public"]["Enums"]["link_status"]
          trips: number
        }[]
      }
      carrier_presence: {
        Args: never
        Returns: {
          city: string
          country: string
          lat: number
          lon: number
          tractors: number
          trucks: number
          vans: number
        }[]
      }
      carrier_rating: {
        Args: { p_company_id?: string }
        Returns: {
          ratings_count: number
          score: number
        }[]
      }
      carrier_scorecard: {
        Args: { p_company_id?: string }
        Returns: {
          abandoned: number
          claims: number
          direct_accept_pct: number
          direct_decided: number
          docs_pct: number
          on_time_pct: number
          rating: number
          ratings_count: number
          timed_stops: number
          trips: number
        }[]
      }
      carrier_set_trip_trailer: {
        Args: { p_order_id: string; p_trailer_id: string }
        Returns: {
          assigned_company_id: string | null
          assigned_driver_id: string | null
          assigned_trailer_id: string | null
          assigned_vehicle_id: string | null
          billing: Database["public"]["Enums"]["billing_status"]
          chosen_offer_id: string | null
          closed_at: string | null
          comment: string | null
          commission_bps: number | null
          container_feet: number | null
          contract_party: Database["public"]["Enums"]["contract_party"]
          created_at: string
          created_by: string | null
          currency: string
          deadline_at: string | null
          desk_contract: Database["public"]["Enums"]["contract_party"]
          dispatch_mode: Database["public"]["Enums"]["dispatch_mode"]
          distance_auto_km: number | null
          distance_km: number | null
          distance_source: Database["public"]["Enums"]["distance_source"]
          group_released_at: string | null
          group_until: string | null
          group_vehicle_ids: string[] | null
          haul_kind: Database["public"]["Enums"]["haul_kind"]
          id: string
          invoice_ref: string | null
          invoiced_at: string | null
          ldm: number | null
          material_code: string | null
          order_type: Database["public"]["Enums"]["order_type"]
          paid_at: string | null
          planned_qty: number | null
          planned_volume_m3: number | null
          pricing_mode: string
          published_at: string | null
          rate_cents: number | null
          rate_per_km_cents: number | null
          ref: string
          required_body: string | null
          required_loading: string[]
          route_bounds: Json | null
          route_computed_at: string | null
          route_fingerprint: string | null
          route_geometry: string | null
          semi_features: string[]
          settled_at: string | null
          shipper_company_id: string
          shipper_company_kind: Database["public"]["Enums"]["party_role"]
          shipper_fee_bps: number | null
          shipper_ref: string | null
          site_pricing: Database["public"]["Enums"]["site_pricing"] | null
          site_rate_cents: number | null
          status: Database["public"]["Enums"]["order_status"]
          terms_document_id: string | null
          tipper_config: string | null
          track_token: string | null
          trailer: string | null
          trailer_plate: string | null
          updated_at: string
          waiting: Json
          waiting_cents: number
        }
        SetofOptions: {
          from: "*"
          to: "orders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      carrier_site_approve_day: {
        Args: { p_day_id: string }
        Returns: undefined
      }
      carrier_site_load_save: {
        Args: {
          p_data?: Json
          p_day_id: string
          p_load_id?: string
          p_weigh_ticket_id?: string
        }
        Returns: string
      }
      carrier_trip_trailers: {
        Args: { p_order_ids: string[] }
        Returns: {
          order_id: string
          trailer_id: string
        }[]
      }
      carrier_update_client: {
        Args: {
          p_auto_invoice?: boolean
          p_business_id: string
          p_client_id: string
          p_country?: string
          p_email: string
          p_name: string
        }
        Returns: undefined
      }
      change_trip_assignment: {
        Args: {
          p_driver_id?: string
          p_order_id: string
          p_reason?: string
          p_vehicle_id?: string
        }
        Returns: undefined
      }
      choose_offer: {
        Args: { p_offer_id: string }
        Returns: {
          assigned_company_id: string | null
          assigned_driver_id: string | null
          assigned_trailer_id: string | null
          assigned_vehicle_id: string | null
          billing: Database["public"]["Enums"]["billing_status"]
          chosen_offer_id: string | null
          closed_at: string | null
          comment: string | null
          commission_bps: number | null
          container_feet: number | null
          contract_party: Database["public"]["Enums"]["contract_party"]
          created_at: string
          created_by: string | null
          currency: string
          deadline_at: string | null
          desk_contract: Database["public"]["Enums"]["contract_party"]
          dispatch_mode: Database["public"]["Enums"]["dispatch_mode"]
          distance_auto_km: number | null
          distance_km: number | null
          distance_source: Database["public"]["Enums"]["distance_source"]
          group_released_at: string | null
          group_until: string | null
          group_vehicle_ids: string[] | null
          haul_kind: Database["public"]["Enums"]["haul_kind"]
          id: string
          invoice_ref: string | null
          invoiced_at: string | null
          ldm: number | null
          material_code: string | null
          order_type: Database["public"]["Enums"]["order_type"]
          paid_at: string | null
          planned_qty: number | null
          planned_volume_m3: number | null
          pricing_mode: string
          published_at: string | null
          rate_cents: number | null
          rate_per_km_cents: number | null
          ref: string
          required_body: string | null
          required_loading: string[]
          route_bounds: Json | null
          route_computed_at: string | null
          route_fingerprint: string | null
          route_geometry: string | null
          semi_features: string[]
          settled_at: string | null
          shipper_company_id: string
          shipper_company_kind: Database["public"]["Enums"]["party_role"]
          shipper_fee_bps: number | null
          shipper_ref: string | null
          site_pricing: Database["public"]["Enums"]["site_pricing"] | null
          site_rate_cents: number | null
          status: Database["public"]["Enums"]["order_status"]
          terms_document_id: string | null
          tipper_config: string | null
          track_token: string | null
          trailer: string | null
          trailer_plate: string | null
          updated_at: string
          waiting: Json
          waiting_cents: number
        }
        SetofOptions: {
          from: "*"
          to: "orders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      choose_quote: {
        Args: { p_offer_id: string; p_price_cents: number }
        Returns: Database["public"]["Tables"]["orders"]["Row"]
      }
      claim_detail: { Args: { p_claim_id: string }; Returns: Json }
      claim_driver_invite: {
        Args: { p_invite_id: string; p_user_id: string }
        Returns: string
      }
      claims_open_count: { Args: never; Returns: number }
      close_order: {
        Args: { p_order_id: string }
        Returns: {
          assigned_company_id: string | null
          assigned_driver_id: string | null
          assigned_trailer_id: string | null
          assigned_vehicle_id: string | null
          billing: Database["public"]["Enums"]["billing_status"]
          chosen_offer_id: string | null
          closed_at: string | null
          comment: string | null
          commission_bps: number | null
          container_feet: number | null
          contract_party: Database["public"]["Enums"]["contract_party"]
          created_at: string
          created_by: string | null
          currency: string
          deadline_at: string | null
          desk_contract: Database["public"]["Enums"]["contract_party"]
          dispatch_mode: Database["public"]["Enums"]["dispatch_mode"]
          distance_auto_km: number | null
          distance_km: number | null
          distance_source: Database["public"]["Enums"]["distance_source"]
          group_released_at: string | null
          group_until: string | null
          group_vehicle_ids: string[] | null
          haul_kind: Database["public"]["Enums"]["haul_kind"]
          id: string
          invoice_ref: string | null
          invoiced_at: string | null
          ldm: number | null
          material_code: string | null
          order_type: Database["public"]["Enums"]["order_type"]
          paid_at: string | null
          planned_qty: number | null
          planned_volume_m3: number | null
          pricing_mode: string
          published_at: string | null
          rate_cents: number | null
          rate_per_km_cents: number | null
          ref: string
          required_body: string | null
          required_loading: string[]
          route_bounds: Json | null
          route_computed_at: string | null
          route_fingerprint: string | null
          route_geometry: string | null
          semi_features: string[]
          settled_at: string | null
          shipper_company_id: string
          shipper_company_kind: Database["public"]["Enums"]["party_role"]
          shipper_fee_bps: number | null
          shipper_ref: string | null
          site_pricing: Database["public"]["Enums"]["site_pricing"] | null
          site_rate_cents: number | null
          status: Database["public"]["Enums"]["order_status"]
          terms_document_id: string | null
          tipper_config: string | null
          track_token: string | null
          trailer: string | null
          trailer_plate: string | null
          updated_at: string
          waiting: Json
          waiting_cents: number
        }
        SetofOptions: {
          from: "*"
          to: "orders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      close_order_email_draft: {
        Args: { p_id: string; p_order_id?: string }
        Returns: undefined
      }
      comment_claim: {
        Args: { p_body: string; p_claim_id: string }
        Returns: number
      }
      company_members: {
        Args: never
        Returns: {
          created_at: string
          email: string
          full_name: string
          last_sign_in_at: string
          member_kind: string
          user_id: string
        }[]
      }
      company_readiness: {
        Args: { p_company_id: string }
        Returns: {
          approved_vehicles: number
          can_take_orders: boolean
          documents_ok: boolean
          has_insurance: boolean
          has_license: boolean
          insurance_valid_until: string
          license_valid_until: string
        }[]
      }
      company_trust: {
        Args: { p_company_id?: string }
        Returns: {
          avg_days_late: number
          bank_changed_at: string
          company_id: string
          country: string
          done_12m: number
          first_done_at: string
          freight_avg_days_late: number
          freight_invoices_count: number
          freight_overdue: number
          freight_paid_late: number
          freight_paid_on_time: number
          invoiced_count: number
          on_platform_since: string
          overdue_count: number
          paid_late: number
          paid_on_time: number
          register_extract_approved: boolean
          register_extract_issued_on: string
          register_extract_valid_until: string
          registered_on: string
          registry_checked_at: string
          registry_prepayment: boolean
          registry_situations: string[]
          registry_vat: boolean
          registry_verdict: string
          reports_late: number
          reports_on_time: number
          reports_unpaid: number
          signatory_approved: boolean
          signatory_issued_on: string
          signatory_valid_until: string
          tax_debt_approved: boolean
          tax_debt_issued_on: string
          tax_debt_valid_until: string
          vat_certificate_approved: boolean
          vat_certificate_issued_on: string
          vat_certificate_valid_until: string
        }[]
      }
      company_verified: { Args: { p_company_id: string }; Returns: boolean }
      complete_stop: {
        Args: {
          p_accuracy_m?: number
          p_damage_note?: string
          p_lat?: number
          p_lon?: number
          p_stop_id: string
        }
        Returns: {
          address: string
          arrived_at: string | null
          arrived_lat: number | null
          arrived_lon: number | null
          cargo_weight_kg: number | null
          city: string
          company_name: string | null
          completed_accuracy_m: number | null
          completed_at: string | null
          completed_lat: number | null
          completed_lon: number | null
          consignee: string | null
          contact_name: string | null
          contact_phone: string | null
          country: string | null
          created_at: string
          damage_note: string | null
          eta_at: string | null
          eta_source: Database["public"]["Enums"]["eta_source"] | null
          eta_updated_at: string | null
          external_ref: string | null
          geocode_score: number | null
          id: string
          lat: number | null
          leg_distance_m: number | null
          leg_duration_s: number | null
          lon: number | null
          note: string | null
          order_id: string
          place_kind: Database["public"]["Enums"]["place_kind"] | null
          place_name: string | null
          role: Database["public"]["Enums"]["stop_role"]
          scheduled_date: string | null
          scheduled_time: string | null
          seal_required: boolean | null
          sequence: number
          trailer_loaded: boolean | null
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "order_stops"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      completed_orders: {
        Args: { p_from?: string; p_to?: string }
        Returns: {
          can_rate: boolean
          carrier_name: string
          closed_at: string
          commission_bps: number
          commission_cents: number
          container_feet: number
          contract_party: Database["public"]["Enums"]["contract_party"]
          currency: string
          distance_km: number
          documents: Json
          haul_kind: Database["public"]["Enums"]["haul_kind"]
          id: string
          order_type: Database["public"]["Enums"]["order_type"]
          payout_cents: number
          rate_cents: number
          rating_comment: string
          rating_score: number
          ref: string
          route_bounds: Json
          route_geometry: string
          shipper_name: string
          shipper_ref: string
          stops: Json
          trailer: string
          trailer_plate: string
          vehicle_plate: string
          week: string
        }[]
      }
      confirm_freight_invoice_paid: {
        Args: { p_invoice_id: string }
        Returns: undefined
      }
      confirm_order: {
        Args: { p_order_id: string }
        Returns: {
          assigned_company_id: string | null
          assigned_driver_id: string | null
          assigned_trailer_id: string | null
          assigned_vehicle_id: string | null
          billing: Database["public"]["Enums"]["billing_status"]
          chosen_offer_id: string | null
          closed_at: string | null
          comment: string | null
          commission_bps: number | null
          container_feet: number | null
          contract_party: Database["public"]["Enums"]["contract_party"]
          created_at: string
          created_by: string | null
          currency: string
          deadline_at: string | null
          desk_contract: Database["public"]["Enums"]["contract_party"]
          dispatch_mode: Database["public"]["Enums"]["dispatch_mode"]
          distance_auto_km: number | null
          distance_km: number | null
          distance_source: Database["public"]["Enums"]["distance_source"]
          group_released_at: string | null
          group_until: string | null
          group_vehicle_ids: string[] | null
          haul_kind: Database["public"]["Enums"]["haul_kind"]
          id: string
          invoice_ref: string | null
          invoiced_at: string | null
          ldm: number | null
          material_code: string | null
          order_type: Database["public"]["Enums"]["order_type"]
          paid_at: string | null
          planned_qty: number | null
          planned_volume_m3: number | null
          pricing_mode: string
          published_at: string | null
          rate_cents: number | null
          rate_per_km_cents: number | null
          ref: string
          required_body: string | null
          required_loading: string[]
          route_bounds: Json | null
          route_computed_at: string | null
          route_fingerprint: string | null
          route_geometry: string | null
          semi_features: string[]
          settled_at: string | null
          shipper_company_id: string
          shipper_company_kind: Database["public"]["Enums"]["party_role"]
          shipper_fee_bps: number | null
          shipper_ref: string | null
          site_pricing: Database["public"]["Enums"]["site_pricing"] | null
          site_rate_cents: number | null
          status: Database["public"]["Enums"]["order_status"]
          terms_document_id: string | null
          tipper_config: string | null
          track_token: string | null
          trailer: string | null
          trailer_plate: string | null
          updated_at: string
          waiting: Json
          waiting_cents: number
        }
        SetofOptions: {
          from: "*"
          to: "orders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      confirm_vehicle_check: {
        Args: { p_check_id: string; p_reason: string }
        Returns: undefined
      }
      copy_allowance_template: {
        Args: { p_template_id: string }
        Returns: string
      }
      copy_tes_template: { Args: { p_template_id: string }; Returns: string }
      create_driver_invite: {
        Args: { p_driver_id: string }
        Returns: {
          code: string
          token: string
        }[]
      }
      create_order: {
        Args: { p_order: Json; p_publish?: boolean; p_stops: Json }
        Returns: {
          assigned_company_id: string | null
          assigned_driver_id: string | null
          assigned_trailer_id: string | null
          assigned_vehicle_id: string | null
          billing: Database["public"]["Enums"]["billing_status"]
          chosen_offer_id: string | null
          closed_at: string | null
          comment: string | null
          commission_bps: number | null
          container_feet: number | null
          contract_party: Database["public"]["Enums"]["contract_party"]
          created_at: string
          created_by: string | null
          currency: string
          deadline_at: string | null
          desk_contract: Database["public"]["Enums"]["contract_party"]
          dispatch_mode: Database["public"]["Enums"]["dispatch_mode"]
          distance_auto_km: number | null
          distance_km: number | null
          distance_source: Database["public"]["Enums"]["distance_source"]
          group_released_at: string | null
          group_until: string | null
          group_vehicle_ids: string[] | null
          haul_kind: Database["public"]["Enums"]["haul_kind"]
          id: string
          invoice_ref: string | null
          invoiced_at: string | null
          ldm: number | null
          material_code: string | null
          order_type: Database["public"]["Enums"]["order_type"]
          paid_at: string | null
          planned_qty: number | null
          planned_volume_m3: number | null
          pricing_mode: string
          published_at: string | null
          rate_cents: number | null
          rate_per_km_cents: number | null
          ref: string
          required_body: string | null
          required_loading: string[]
          route_bounds: Json | null
          route_computed_at: string | null
          route_fingerprint: string | null
          route_geometry: string | null
          semi_features: string[]
          settled_at: string | null
          shipper_company_id: string
          shipper_company_kind: Database["public"]["Enums"]["party_role"]
          shipper_fee_bps: number | null
          shipper_ref: string | null
          site_pricing: Database["public"]["Enums"]["site_pricing"] | null
          site_rate_cents: number | null
          status: Database["public"]["Enums"]["order_status"]
          terms_document_id: string | null
          tipper_config: string | null
          track_token: string | null
          trailer: string | null
          trailer_plate: string | null
          updated_at: string
          waiting: Json
          waiting_cents: number
        }
        SetofOptions: {
          from: "*"
          to: "orders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      decide_vehicle: {
        Args: {
          p_decision: Database["public"]["Enums"]["vehicle_access"]
          p_note?: string
          p_vehicle_id: string
        }
        Returns: {
          access: Database["public"]["Enums"]["vehicle_access"]
          adr: boolean
          approved_at: string | null
          axles: number
          base_city: string
          base_country: string | null
          base_lat: number | null
          base_lon: number | null
          body_type: Database["public"]["Enums"]["body_type"] | null
          body_volume_m3: number | null
          cab_color: string | null
          company_id: string
          company_kind: Database["public"]["Enums"]["party_role"]
          container_feet: number[]
          coupling_distance_m: number | null
          created_at: string
          driver_name: string | null
          euro_class: Database["public"]["Enums"]["euro_class"]
          gross_max_kg: number | null
          id: string
          inner_height_m: number | null
          inner_length_m: number | null
          inner_width_m: number | null
          languages: string[]
          ldm: number | null
          loading: string[]
          make: string
          payload_kg: number | null
          plate: string
          reefer: boolean
          reefer_inspection_until: string | null
          rejected_at: string | null
          rejection_reason: string | null
          side_loading: boolean
          submitted_at: string | null
          tail_lift: boolean
          tare_kg: number | null
          updated_at: string
          vehicle_class: Database["public"]["Enums"]["vehicle_class"]
          whatsapp: string | null
        }
        SetofOptions: {
          from: "*"
          to: "vehicles"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      delete_company: { Args: { p_company_id: string }; Returns: string[] }
      delete_conversation: {
        Args: { p_conversation_id: string }
        Returns: string
      }
      delete_freight_invoice: {
        Args: { p_invoice_id: string }
        Returns: undefined
      }
      delete_order: { Args: { p_order_id: string }; Returns: string }
      desk_matches: {
        Args: { p_region?: string }
        Returns: {
          combo_id: string
          line_km: number
          misfit: string
          order_id: string
          vehicle_id: string
        }[]
      }
      desk_orders: {
        Args: { p_limit?: number; p_region?: string }
        Returns: {
          comment: string
          container_feet: number
          desk_contract: Database["public"]["Enums"]["contract_party"]
          distance_km: number
          finish_city: string
          group_until: string
          group_vehicle_ids: string[]
          haul_kind: Database["public"]["Enums"]["haul_kind"]
          id: string
          ldm: number
          offers_count: number
          order_type: Database["public"]["Enums"]["order_type"]
          pickup_city: string
          pickup_date: string
          pickup_time: string
          published_at: string
          rate_cents: number
          ref: string
          requirements: Json
          route_bounds: Json
          route_geometry: string
          shipper_name: string
          stops: Json
          taken_by_me: boolean
          trailer: string
          trailer_plate: string
        }[]
      }
      desk_regions: {
        Args: never
        Returns: {
          city: string
          open_orders: number
        }[]
      }
      detach_driver_login: { Args: { p_driver_id: string }; Returns: string }
      detach_order_email_draft: { Args: { p_id: string }; Returns: undefined }
      direct_assign_order: {
        Args: { p_order_id: string; p_vehicle_id: string }
        Returns: {
          assigned_company_id: string | null
          assigned_driver_id: string | null
          assigned_trailer_id: string | null
          assigned_vehicle_id: string | null
          billing: Database["public"]["Enums"]["billing_status"]
          chosen_offer_id: string | null
          closed_at: string | null
          comment: string | null
          commission_bps: number | null
          container_feet: number | null
          contract_party: Database["public"]["Enums"]["contract_party"]
          created_at: string
          created_by: string | null
          currency: string
          deadline_at: string | null
          desk_contract: Database["public"]["Enums"]["contract_party"]
          dispatch_mode: Database["public"]["Enums"]["dispatch_mode"]
          distance_auto_km: number | null
          distance_km: number | null
          distance_source: Database["public"]["Enums"]["distance_source"]
          group_released_at: string | null
          group_until: string | null
          group_vehicle_ids: string[] | null
          haul_kind: Database["public"]["Enums"]["haul_kind"]
          id: string
          invoice_ref: string | null
          invoiced_at: string | null
          ldm: number | null
          material_code: string | null
          order_type: Database["public"]["Enums"]["order_type"]
          paid_at: string | null
          planned_qty: number | null
          planned_volume_m3: number | null
          pricing_mode: string
          published_at: string | null
          rate_cents: number | null
          rate_per_km_cents: number | null
          ref: string
          required_body: string | null
          required_loading: string[]
          route_bounds: Json | null
          route_computed_at: string | null
          route_fingerprint: string | null
          route_geometry: string | null
          semi_features: string[]
          settled_at: string | null
          shipper_company_id: string
          shipper_company_kind: Database["public"]["Enums"]["party_role"]
          shipper_fee_bps: number | null
          shipper_ref: string | null
          site_pricing: Database["public"]["Enums"]["site_pricing"] | null
          site_rate_cents: number | null
          status: Database["public"]["Enums"]["order_status"]
          terms_document_id: string | null
          tipper_config: string | null
          track_token: string | null
          trailer: string | null
          trailer_plate: string | null
          updated_at: string
          waiting: Json
          waiting_cents: number
        }
        SetofOptions: {
          from: "*"
          to: "orders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      documents_needing_attention: {
        Args: { p_within_days?: number }
        Returns: {
          approved_vehicles: number
          company_id: string
          company_name: string
          days_left: number
          kind: Database["public"]["Enums"]["document_kind"]
          valid_until: string
        }[]
      }
      downtime_orders_of: {
        Args: { p_downtime_id: string }
        Returns: {
          first_day: string
          order_id: string
          ref: string
        }[]
      }
      driver_ack_route_changes: {
        Args: { p_order_id: string }
        Returns: number
      }
      driver_arrive_stop: {
        Args: {
          p_at?: string
          p_event_id?: string
          p_lat?: number
          p_lon?: number
          p_stop_id: string
        }
        Returns: undefined
      }
      driver_complete_stop: {
        Args: {
          p_accuracy_m?: number
          p_at?: string
          p_damage_note?: string
          p_event_id?: string
          p_lat?: number
          p_lon?: number
          p_stop_id: string
        }
        Returns: undefined
      }
      driver_day_countries: {
        Args: { p_from: string; p_to: string }
        Returns: {
          countries: string[]
          day: string
          driver_id: string
          last_country: string
        }[]
      }
      driver_defect_add: {
        Args: { p_at?: string; p_data: Json; p_event_id?: string }
        Returns: string
      }
      driver_earnings: { Args: { p_from: string; p_to: string }; Returns: Json }
      driver_fuel_add: {
        Args: { p_at?: string; p_data: Json; p_event_id?: string }
        Returns: undefined
      }
      driver_fuel_state: { Args: never; Returns: Json }
      driver_expense_add: {
        Args: { p_at?: string; p_data: Json; p_event_id?: string }
        Returns: undefined
      }
      driver_expense_state: { Args: never; Returns: Json }
      carrier_driver_expenses: { Args: { p_from: string; p_to: string }; Returns: Json }
      carrier_expense_reimburse: { Args: { p_done: boolean; p_id: string }; Returns: undefined }
      driver_incident_add: {
        Args: { p_at?: string; p_data: Json; p_event_id?: string }
        Returns: string
      }
      driver_incident_photo_add: {
        Args: { p_event_id?: string; p_incident_event: string; p_path?: string }
        Returns: string
      }
      driver_incident_list: { Args: never; Returns: Json }
      driver_documents: { Args: never; Returns: Json }
      driver_assistant_state: { Args: never; Returns: Json }
      driver_assistant_ask: { Args: { p_text: string }; Returns: Json }
      agent_driver_day: { Args: { p_conversation_id: string; p_token: string }; Returns: Json }
      driver_place_rate: { Args: { p_at?: string; p_data: Json; p_event_id?: string; p_stop: string }; Returns: undefined }
      driver_place_info: { Args: { p_stops: string[] }; Returns: Json }
      carrier_incident_handle: { Args: { p_done: boolean; p_id: string; p_note?: string }; Returns: undefined }
      driver_inspection_add: {
        Args: { p_at?: string; p_data: Json; p_event_id?: string }
        Returns: Json
      }
      driver_inspection_state: { Args: never; Returns: Json }
      driver_invite_lookup: {
        Args: { p_code?: string; p_phone?: string; p_token?: string }
        Returns: {
          auth_user_id: string
          company_name: string
          driver_id: string
          full_name: string
          invite_id: string
        }[]
      }
      driver_maintenance_state: { Args: never; Returns: Json }
      driver_chat: { Args: { p_driver_id?: string }; Returns: Json }
      driver_chat_threads: { Args: never; Returns: Json }
      driver_chat_unread: { Args: never; Returns: number }
      driver_me: { Args: never; Returns: Json }
      driver_native_push_subscribe: {
        Args: { p_locale?: string; p_platform: string; p_token: string }
        Returns: undefined
      }
      driver_native_push_unsubscribe: {
        Args: { p_token: string }
        Returns: undefined
      }
      driver_push_subscribe: {
        Args: {
          p_auth: string
          p_endpoint: string
          p_locale?: string
          p_p256dh: string
        }
        Returns: undefined
      }
      driver_push_unsubscribe: {
        Args: { p_endpoint: string }
        Returns: undefined
      }
      driver_register_photo: {
        Args: {
          p_angle?: string
          p_captured_at?: string
          p_cmr?: boolean
          p_damage?: boolean
          p_external_id?: string
          p_lat?: number
          p_lon?: number
          p_mime_type: string
          p_order_id: string
          p_signer_name?: string
          p_size_bytes: number
          p_stop_id: string
          p_storage_path: string
          p_subject: Database["public"]["Enums"]["photo_subject"]
        }
        Returns: string
      }
      driver_report_problem: {
        Args: { p_order_id: string; p_text: string }
        Returns: undefined
      }
      driver_request_change: {
        Args: {
          p_address?: string
          p_lat?: number
          p_lon?: number
          p_message: string
          p_order_id: string
          p_stop_id: string
        }
        Returns: string
      }
      driver_route_changes: {
        Args: { p_order_id: string }
        Returns: {
          actor_side: string
          changes: Json
          created_at: string
          id: number
          kind: Database["public"]["Enums"]["amendment_kind"]
          reason: string
          stop_label: string
          stop_role: Database["public"]["Enums"]["stop_role"]
        }[]
      }
      driver_shift_action: {
        Args: {
          p_action: string
          p_at?: string
          p_event_id?: string
          p_lat?: number
          p_lon?: number
        }
        Returns: undefined
      }
      driver_site_action: {
        Args: {
          p_action: string
          p_at?: string
          p_data?: Json
          p_event_id?: string
          p_job_id?: string
        }
        Returns: undefined
      }
      driver_site_state: { Args: never; Returns: Json }
      driver_space_context: { Args: { p_order_id: string }; Returns: Json }
      driver_space_report: {
        Args: {
          p_at?: string
          p_event_id?: string
          p_free_pallets: number
          p_order_id: string
          p_photo_path?: string
          p_sealed?: boolean
          p_stackable?: boolean
          p_stop_id?: string
        }
        Returns: Json
      }
      driver_tasks: {
        Args: never
        Returns: {
          closed_at: string
          comment: string
          container_feet: number
          deadline_at: string
          direct: boolean
          distance_km: number
          haul_kind: Database["public"]["Enums"]["haul_kind"]
          id: string
          ldm: number
          order_type: Database["public"]["Enums"]["order_type"]
          plate: string
          ref: string
          shipper_name: string
          status: Database["public"]["Enums"]["order_status"]
          stops: Json
          trailer: string
          trailer_plate: string
        }[]
      }
      driver_trip_photos: {
        Args: { p_order_id: string }
        Returns: {
          angle: string
          captured_at: string
          id: string
          kind: Database["public"]["Enums"]["trip_document_kind"]
          phase: Database["public"]["Enums"]["trip_phase"]
          signer_name: string
          stop_id: string
          storage_path: string
          subject: Database["public"]["Enums"]["photo_subject"]
        }[]
      }
      driver_trip_trailers: {
        Args: never
        Returns: {
          body_type: Database["public"]["Enums"]["body_type"]
          kind: Database["public"]["Enums"]["trailer_kind"]
          order_id: string
          plate: string
        }[]
      }
      driver_trips: {
        Args: { p_from: string; p_to: string }
        Returns: {
          closed_at: string
          distance_km: number
          driver_id: string
          order_id: string
          payout_cents: number
          plate: string
          ref: string
          started_at: string
          stops_done: number
        }[]
      }
      driver_vehicle_downtime: { Args: never; Returns: Json }
      expire_order_deadlines: { Args: never; Returns: number }
      file_claim: {
        Args: {
          p_amount_cents?: number
          p_description: string
          p_kind: Database["public"]["Enums"]["claim_kind"]
          p_order_id: string
          p_stop_id?: string
        }
        Returns: {
          against_company_id: string
          amount_cents: number | null
          created_at: string
          description: string
          filed_by: string | null
          filed_by_company_id: string
          filed_by_role: Database["public"]["Enums"]["party_role"]
          id: string
          kind: Database["public"]["Enums"]["claim_kind"]
          mirrored_at: string | null
          mirrored_to: string | null
          order_id: string
          ref: string
          resolution: string | null
          resolved_at: string | null
          resolved_by: string | null
          status: Database["public"]["Enums"]["claim_status"]
          stop_id: string | null
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "claims"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      fleet_downtime_orders: {
        Args: never
        Returns: {
          downtime_id: string
          first_day: string
          order_id: string
          ref: string
          status: Database["public"]["Enums"]["order_status"]
        }[]
      }
      fleet_free_points: {
        Args: never
        Returns: {
          after_ref: string
          city: string
          free_local: string
          source: string
          vehicle_id: string
        }[]
      }
      fleet_km_span: {
        Args: { p_from: string }
        Returns: {
          km_end: number
          km_start: number
          readings: number
          vehicle_id: string
        }[]
      }
      fleet_odometers: {
        Args: never
        Returns: {
          km: number
          vehicle_id: string
        }[]
      }
      fleet_size: {
        Args: never
        Returns: {
          regions: number
          vehicles: number
        }[]
      }
      forwarder_docs_status: {
        Args: { p_company_ids?: string[] }
        Returns: {
          company_id: string
          insurance: string
          ok: boolean
          overall: string
          register_extract: string
          required: boolean
        }[]
      }
      forwarder_policies: {
        Args: { p_company_ids: string[] }
        Returns: {
          cargo_owner: boolean
          company_id: string
          policy_until: string
        }[]
      }
      forwarder_status: {
        Args: { p_company_id?: string }
        Returns: {
          allowed: boolean
          applies: boolean
          grace_until: string
          in_grace: boolean
          license_ok: boolean
          needs_license: boolean
          policy_until: string
          shipper_role: Database["public"]["Enums"]["shipper_role"]
        }[]
      }
      freeze_company: {
        Args: { p_company_id: string; p_reason?: string }
        Returns: {
          activated_at: string | null
          approved_at: string | null
          bic: string | null
          billing_city: string | null
          billing_country: string | null
          billing_email: string | null
          billing_postal_code: string | null
          billing_reference: string | null
          billing_street: string | null
          business_id: string
          client_of: string | null
          contact_email: string
          country: string
          created_at: string
          currency: string
          einvoice_operator: string | null
          einvoice_ovt: string | null
          freeze_reason: string | null
          frozen_at: string | null
          frozen_by: string | null
          iban: string | null
          id: string
          is_test: boolean
          kind: Database["public"]["Enums"]["party_role"]
          language: string
          legal_city: string | null
          legal_country: string | null
          legal_name: string | null
          legal_postal_code: string | null
          legal_street: string | null
          name: string
          partnership: Database["public"]["Enums"]["partnership_mode"] | null
          pending_partnership:
            | Database["public"]["Enums"]["partnership_mode"]
            | null
          pending_partnership_from: string | null
          registry_check: Json | null
          rejected_at: string | null
          rejection_reason: string | null
          shipper_role: Database["public"]["Enums"]["shipper_role"]
          status: Database["public"]["Enums"]["company_status"]
          subscription_fees_from: string | null
          updated_at: string
          vat_number: string | null
          waste_registrations: Json
        }
        SetofOptions: {
          from: "*"
          to: "companies"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      freight_invoice_targets: {
        Args: never
        Returns: {
          amount_cents: number
          currency: string
          default_amount_cents: number
          default_currency: string
          default_send_to: string
          due_on: string
          editable: boolean
          invoice_id: string
          issued_on: string
          number: string
          order_id: string
          paid_at: string
          paid_confirmed_at: string
          paid_marked_side: string
          reminder_1_at: string
          reminder_2_at: string
          report_prefilled: boolean
          send_to: string
        }[]
      }
      gps_connection_create: {
        Args: {
          p_account_name: string
          p_account_ref?: string
          p_api_host: string
          p_company_id: string
          p_label: string
          p_provider: string
          p_token: string
          p_user_id: string
        }
        Returns: string
      }
      gps_connection_delete: {
        Args: { p_company_id: string; p_id: string }
        Returns: undefined
      }
      gps_connection_set_token: {
        Args: { p_id: string; p_token: string }
        Returns: undefined
      }
      gps_connection_token: { Args: { p_id: string }; Returns: string }
      grant_verification: {
        Args: { p_company_id: string; p_note?: string; p_seen_at: string }
        Returns: undefined
      }
      group_take_order: {
        Args: { p_order_id: string; p_vehicle_id: string }
        Returns: {
          assigned_company_id: string | null
          assigned_driver_id: string | null
          assigned_trailer_id: string | null
          assigned_vehicle_id: string | null
          billing: Database["public"]["Enums"]["billing_status"]
          chosen_offer_id: string | null
          closed_at: string | null
          comment: string | null
          commission_bps: number | null
          container_feet: number | null
          contract_party: Database["public"]["Enums"]["contract_party"]
          created_at: string
          created_by: string | null
          currency: string
          deadline_at: string | null
          desk_contract: Database["public"]["Enums"]["contract_party"]
          dispatch_mode: Database["public"]["Enums"]["dispatch_mode"]
          distance_auto_km: number | null
          distance_km: number | null
          distance_source: Database["public"]["Enums"]["distance_source"]
          group_released_at: string | null
          group_until: string | null
          group_vehicle_ids: string[] | null
          haul_kind: Database["public"]["Enums"]["haul_kind"]
          id: string
          invoice_ref: string | null
          invoiced_at: string | null
          ldm: number | null
          material_code: string | null
          order_type: Database["public"]["Enums"]["order_type"]
          paid_at: string | null
          planned_qty: number | null
          planned_volume_m3: number | null
          pricing_mode: string
          published_at: string | null
          rate_cents: number | null
          rate_per_km_cents: number | null
          ref: string
          required_body: string | null
          required_loading: string[]
          route_bounds: Json | null
          route_computed_at: string | null
          route_fingerprint: string | null
          route_geometry: string | null
          semi_features: string[]
          settled_at: string | null
          shipper_company_id: string
          shipper_company_kind: Database["public"]["Enums"]["party_role"]
          shipper_fee_bps: number | null
          shipper_ref: string | null
          site_pricing: Database["public"]["Enums"]["site_pricing"] | null
          site_rate_cents: number | null
          status: Database["public"]["Enums"]["order_status"]
          terms_document_id: string | null
          tipper_config: string | null
          track_token: string | null
          trailer: string | null
          trailer_plate: string | null
          updated_at: string
          waiting: Json
          waiting_cents: number
        }
        SetofOptions: {
          from: "*"
          to: "orders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      handle_support_message: { Args: { p_id: number }; Returns: undefined }
      inbound_order_target: { Args: { p_token: string }; Returns: Json }
      invoice_counterparties: {
        Args: never
        Returns: {
          agreed_at: string
          counterparty_id: string
          counterparty_name: string
          payment_term_days: number
          proposed_by_me: boolean
          proposed_schedule: string
          proposed_term_days: number
          schedule: string
        }[]
      }
      save_equipment_listing: {
        Args: { p_id: string | null; p_vehicle_id: string; p_price_cents: number; p_vat_mode: string; p_down_payment_cents: number; p_months: number; p_final_cents: number | null; p_annual_rate_bps: number; p_odometer_km: number | null; p_description: string }
        Returns: string
      }
      set_equipment_listing_status: { Args: { p_id: string; p_status: string }; Returns: undefined }
      save_equipment_sale_vehicle: {
        Args: {
          p_id: string | null
          p_plate: string
          p_make: string
          p_vehicle_class: Database["public"]["Enums"]["vehicle_class"]
          p_euro_class: Database["public"]["Enums"]["euro_class"]
          p_axles: number
          p_payload_kg: number | null
          p_ldm: number | null
        }
        Returns: string
      }
      submit_equipment_sale_vehicle: { Args: { p_id: string }; Returns: undefined }
      decide_equipment_sale_vehicle: { Args: { p_id: string; p_decision: string; p_note?: string | null }; Returns: undefined }
      equipment_catalog: {
        Args: never
        Returns: {
          listing_id: string
          seller_name: string
          seller_city: string | null
          seller_country: string
          same_country: boolean
          make: string
          vehicle_class: string
          plate: string
          euro_class: string
          axles: number
          odometer_km: number | null
          price_cents: number
          currency: string
          vat_mode: string
          vat_bps: number
          down_payment_cents: number
          months: number
          final_cents: number | null
          annual_rate_bps: number
          description: string
          published_at: string
          my_deal_id: string | null
        }[]
      }
      start_installment_deal: { Args: { p_listing_id: string; p_price_cents: number; p_down_payment_cents: number; p_months: number; p_final_cents: number | null; p_annual_rate_bps: number; p_handover_date: string; p_first_due_date: string }; Returns: string }
      propose_installment_terms: { Args: { p_deal_id: string; p_price_cents: number; p_down_payment_cents: number; p_months: number; p_final_cents: number | null; p_annual_rate_bps: number; p_handover_date: string; p_first_due_date: string }; Returns: number }
      accept_installment_terms: { Args: { p_deal_id: string; p_version: number }; Returns: string }
      cancel_installment_deal: { Args: { p_deal_id: string }; Returns: boolean }
      public_equipment_listings: {
        Args: never
        Returns: {
          make: string
          vehicle_class: string
          odometer_km: number | null
          price_cents: number
          currency: string
          down_payment_cents: number
          months: number
          country: string
          published_on: string
        }[]
      }
      announce_equipment_listing: { Args: { p_listing_id: string; p_limit?: number }; Returns: number }
      my_installment_deals: {
        Args: never
        Returns: {
          deal_id: string
          role: string
          counterparty_name: string
          make: string
          vehicle_class: string
          plate: string
          status: string
          price_cents: number
          currency: string
          months: number
          proposed_by_me: boolean
          contract_number: string | null
          proposed_at: string
        }[]
      }
      mark_installment_first_paid: { Args: { p_deal_id: string }; Returns: undefined }
      confirm_installment_handover: { Args: { p_deal_id: string; p_odometer_km: number | null; p_notes: string | null }; Returns: string }
      mark_installment_paid: { Args: { p_deal_id: string; p_n: number }; Returns: string }
      record_installment_default_step: {
        Args: {
          p_confirmed: boolean
          p_deadline: string | null
          p_deal_id: string
          p_given_on: string
          p_overdue: Json
          p_overdue_cents: number
          p_step: string
        }
        Returns: string
      }
      cancel_installment_with_credit: { Args: { p_deal_id: string }; Returns: string }
      installment_vehicle_status: {
        Args: { p_deal_id: string }
        Returns: {
          odometer_km: number | null
          open_defects: number
          unsafe_defects: number
          maintenance_overdue: number
          maintenance_soon: number
          last_inspection_at: string | null
          downtime_reason: string | null
          vehicle_access: string | null
        }[]
      }
      propose_invoice_terms: {
        Args: { p_counterparty: string; p_schedule: string; p_term_days: number }
        Returns: undefined
      }
      answer_invoice_terms: {
        Args: { p_accept: boolean; p_counterparty: string; p_schedule?: string; p_term_days?: number }
        Returns: undefined
      }
      invoice_subscription_fees: { Args: { p_month: string }; Returns: number }
      carrier_vehicles_in_use: {
        Args: { p_company_id: string; p_month: string }
        Returns: number
      }
      issue_monthly_subscriptions: {
        Args: { p_month: string }
        Returns: number
      }
      known_vehicles_for_shipper: {
        Args: never
        Returns: {
          available: boolean
          axles: number
          busy: boolean
          carrier_bic: string
          carrier_business_id: string
          carrier_iban: string
          carrier_name: string
          container_feet: number[]
          direct_billing: boolean
          driver_email: string
          driver_name: string
          driver_phone: string
          euro_class: Database["public"]["Enums"]["euro_class"]
          in_pool: boolean
          last_trip_at: string
          ldm: number
          make: string
          payload_kg: number
          plate: string
          rating: number
          trips: number
          vehicle_class: Database["public"]["Enums"]["vehicle_class"]
          vehicle_id: string
        }[]
      }
      lane_places: {
        Args: never
        Returns: {
          city: string
          country: string
          lat: number
          lon: number
          uses: number
        }[]
      }
      lane_watch_take_recipients: {
        Args: { p_order_id: string }
        Returns: {
          company_id: string
          company_name: string
          contact_email: string
          lane: string
          language: string
        }[]
      }
      legal_clause: {
        Args: {
          p_kind: Database["public"]["Enums"]["legal_kind"]
          p_locale: string
          p_number: string
        }
        Returns: {
          body: string
          number: string
          section_title: string
          title: string
          version: number
        }[]
      }
      maintenance_due_candidates: {
        Args: { p_days?: number; p_km?: number }
        Returns: {
          company_id: string
          current_km: number
          driver_id: string
          item_id: string
          kind: string
          next_due_km: number
          next_due_on: string
          plate: string
          title: string
          trailer_id: string
          vehicle_id: string
        }[]
      }
      maintenance_sync_downtime: {
        Args: never
        Returns: {
          company_id: string
          downtime_id: string
          due_on: string
          plate: string
          vehicle_id: string
        }[]
      }
      mark_driver_chat_read: {
        Args: { p_driver_id?: string }
        Returns: undefined
      }
      mark_freight_invoice_paid: {
        Args: { p_invoice_id: string; p_paid_on: string }
        Returns: undefined
      }
      mark_site_invoice_paid: {
        Args: { p_invoice_id: string; p_paid_on: string }
        Returns: undefined
      }
      merge_driver_message_translation: {
        Args: { p_id: number; p_lang: string; p_source: string; p_text: string }
        Returns: undefined
      }
      merge_message_translation: {
        Args: { p_id: number; p_lang: string; p_source: string; p_text: string }
        Returns: undefined
      }
      moderate_company: {
        Args: {
          p_company_id: string
          p_decision: Database["public"]["Enums"]["company_status"]
          p_note?: string
        }
        Returns: {
          activated_at: string | null
          approved_at: string | null
          bic: string | null
          billing_city: string | null
          billing_country: string | null
          billing_email: string | null
          billing_postal_code: string | null
          billing_reference: string | null
          billing_street: string | null
          business_id: string
          client_of: string | null
          contact_email: string
          country: string
          created_at: string
          currency: string
          einvoice_operator: string | null
          einvoice_ovt: string | null
          freeze_reason: string | null
          frozen_at: string | null
          frozen_by: string | null
          iban: string | null
          id: string
          is_test: boolean
          kind: Database["public"]["Enums"]["party_role"]
          language: string
          legal_city: string | null
          legal_country: string | null
          legal_name: string | null
          legal_postal_code: string | null
          legal_street: string | null
          name: string
          partnership: Database["public"]["Enums"]["partnership_mode"] | null
          pending_partnership:
            | Database["public"]["Enums"]["partnership_mode"]
            | null
          pending_partnership_from: string | null
          registry_check: Json | null
          rejected_at: string | null
          rejection_reason: string | null
          shipper_role: Database["public"]["Enums"]["shipper_role"]
          status: Database["public"]["Enums"]["company_status"]
          subscription_fees_from: string | null
          updated_at: string
          vat_number: string | null
          waste_registrations: Json
        }
        SetofOptions: {
          from: "*"
          to: "companies"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      moderate_payment_report: {
        Args: { p_note?: string; p_remove: boolean; p_report_id: string }
        Returns: undefined
      }
      my_assignments: {
        Args: never
        Returns: {
          comment: string
          container_feet: number
          deadline_at: string
          distance_km: number
          haul_kind: Database["public"]["Enums"]["haul_kind"]
          id: string
          ldm: number
          order_type: Database["public"]["Enums"]["order_type"]
          rate_cents: number
          ref: string
          route_bounds: Json
          route_geometry: string
          shipper_name: string
          status: Database["public"]["Enums"]["order_status"]
          stops: Json
          trailer: string
          trailer_plate: string
          vehicle_plate: string
        }[]
      }
      my_claims: {
        Args: { p_status?: Database["public"]["Enums"]["claim_status"] }
        Returns: {
          amount_cents: number
          carrier_name: string
          created_at: string
          events_count: number
          filed_by_role: Database["public"]["Enums"]["party_role"]
          id: string
          kind: Database["public"]["Enums"]["claim_kind"]
          last_event_at: string
          mine: boolean
          order_id: string
          order_ref: string
          ref: string
          route_from: string
          route_to: string
          shipper_name: string
          status: Database["public"]["Enums"]["claim_status"]
          updated_at: string
          vehicle_plate: string
        }[]
      }
      my_pending_legal: {
        Args: never
        Returns: {
          kind: Database["public"]["Enums"]["legal_kind"]
          version: number
        }[]
      }
      new_order_digest_take: {
        Args: { p_order_id?: string }
        Returns: {
          company_id: string
          company_name: string
          contact_email: string
          language: string
          orders: Json
        }[]
      }
      new_legal_version: {
        Args: { p_kind: Database["public"]["Enums"]["legal_kind"] }
        Returns: {
          activated_at: string | null
          created_at: string
          effective_from: string
          id: string
          kind: Database["public"]["Enums"]["legal_kind"]
          status: Database["public"]["Enums"]["legal_status"]
          version: number
        }
        SetofOptions: {
          from: "*"
          to: "legal_documents"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      next_carrier_invoice_number: {
        Args: { p_company_id: string; p_year: number }
        Returns: string
      }
      number_carrier_invoice: {
        Args: { p_invoice_id: string; p_year: number }
        Returns: string
      }
      notify_company: {
        Args: {
          p_body?: string
          p_company_id: string
          p_kind: Database["public"]["Enums"]["notification_kind"]
          p_link?: string
          p_title: string
        }
        Returns: number
      }
      offer_quotes: {
        Args: { p_order_ids: string[] }
        Returns: {
          note: string
          offer_id: string
          order_id: string
          price_cents: number
          price_updated_at: string
        }[]
      }
      offer_scorecards: {
        Args: { p_order_ids: string[] }
        Returns: {
          offer_id: string
          on_time_pct: number
          trips: number
        }[]
      }
      offers_for_shipper: {
        Args: { p_order_ids: string[] }
        Returns: {
          axles: number
          base_city: string
          created_at: string
          driver_name: string
          euro_class: Database["public"]["Enums"]["euro_class"]
          is_assigned: boolean
          is_chosen: boolean
          languages: string[]
          make: string
          offer_id: string
          order_id: string
          plate: string
          rating: number
          variant_no: number
        }[]
      }
      onboarding_status: {
        Args: never
        Returns: {
          approved_vehicles: number
          company_id: string
          contact_email: string
          days_on_stage: number
          drivers: number
          has_documents: boolean
          kind: string
          language: string
          last_sign_in_at: string
          name: string
          reminders_sent: number
          stage: string
          stage_since: string
          user_id: string
          vehicles: number
        }[]
      }
      order_chat: { Args: { p_order_id: string }; Returns: Json }
      order_dispatch_card: { Args: { p_order_id: string }; Returns: Json }
      order_dispatch_recipients: {
        Args: { p_order_id: string }
        Returns: {
          company_id: string
          company_name: string
          contact_email: string
          language: string
        }[]
      }
      order_inbox_address: {
        Args: never
        Returns: {
          allowed_senders: string[]
          rotated_at: string
          token: string
        }[]
      }
      order_pricing_info: {
        Args: { p_order_ids: string[] }
        Returns: {
          currency: string
          distance_auto_km: number
          distance_km: number
          order_id: string
          pricing_mode: string
          rate_cents: number
          rate_per_km_cents: number
        }[]
      }
      own_orders_access: { Args: never; Returns: boolean }
      partner_totals: {
        Args: { p_from?: string; p_to?: string }
        Returns: {
          business_id: string
          commission_cents: number
          company_id: string
          company_name: string
          distance_km: number
          orders_count: number
          party: Database["public"]["Enums"]["party_role"]
          payout_cents: number
          rate_cents: number
          rating: number
          ratings_count: number
        }[]
      }
      payment_report_targets: {
        Args: never
        Returns: {
          days_late: number
          editable: boolean
          note: string
          order_id: string
          removed: boolean
          status: string
        }[]
      }
      period_claims: {
        Args: { p_company?: string; p_from: string; p_to: string }
        Returns: {
          amount_cents: number
          carrier_name: string
          created_at: string
          filed_by_role: Database["public"]["Enums"]["party_role"]
          id: string
          kind: Database["public"]["Enums"]["claim_kind"]
          mine: boolean
          order_ref: string
          ref: string
          resolution: string
          resolved_at: string
          shipper_name: string
          status: Database["public"]["Enums"]["claim_status"]
        }[]
      }
      period_invoice: {
        Args: { p_company_id: string; p_period_start: string }
        Returns: {
          company_id: string
          created_at: string
          id: string
          issued_on: string
          kind: Database["public"]["Enums"]["invoice_kind"]
          number: string
          period_start: string
        }
        SetofOptions: {
          from: "*"
          to: "invoices"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      period_report: {
        Args: { p_company?: string; p_from: string; p_to: string }
        Returns: {
          carrier_country: string
          carrier_id: string
          carrier_name: string
          claims: Json
          closed_at: string
          closed_on: string
          cmr_count: number
          commission_bps: number
          commission_cents: number
          container_feet: number
          contract_party: Database["public"]["Enums"]["contract_party"]
          currency: string
          distance_km: number
          documents_count: number
          haul_kind: Database["public"]["Enums"]["haul_kind"]
          id: string
          order_type: Database["public"]["Enums"]["order_type"]
          payout_cents: number
          photos_count: number
          rate_cents: number
          ref: string
          route: string
          shipper_country: string
          shipper_fee_cents: number
          shipper_id: string
          shipper_name: string
          shipper_ref: string
          stops_count: number
          trailer: string
          trailer_plate: string
          vehicle_plate: string
        }[]
      }
      platform_pulse: {
        Args: never
        Returns: {
          metric: string
          threshold: number
          value: number
        }[]
      }
      pool_add_vehicle: { Args: { p_vehicle_id: string }; Returns: undefined }
      pool_remove_vehicle: {
        Args: { p_vehicle_id: string }
        Returns: undefined
      }
      post_order_auto_answer: {
        Args: {
          p_body: string
          p_facts: Json
          p_lang: string
          p_notify: boolean
          p_order_id: string
          p_role: string
          p_user_id: string
        }
        Returns: number
      }
      post_driver_broadcast: { Args: { p_body: string }; Returns: Json }
      post_driver_message: {
        Args: { p_body: string; p_driver_id: string | null; p_quick?: string }
        Returns: Json
      }
      post_order_message: {
        Args: { p_body: string; p_order_id: string; p_quick?: string }
        Returns: Json
      }
      price_guide: {
        Args: {
          p_distance_km: number
          p_haul_kind: Database["public"]["Enums"]["haul_kind"]
        }
        Returns: {
          high_cents: number
          low_cents: number
          median_cents: number
          samples: number
        }[]
      }
      propose_price: {
        Args: { p_order_id: string; p_rate_cents: number; p_reason?: string }
        Returns: undefined
      }
      prune_auth_throttle: { Args: never; Returns: number }
      prune_incidents: { Args: { p_keep_days?: number }; Returns: number }
      publish_draft_order: {
        Args: { p_order_id: string }
        Returns: {
          assigned_company_id: string | null
          assigned_driver_id: string | null
          assigned_trailer_id: string | null
          assigned_vehicle_id: string | null
          billing: Database["public"]["Enums"]["billing_status"]
          chosen_offer_id: string | null
          closed_at: string | null
          comment: string | null
          commission_bps: number | null
          container_feet: number | null
          contract_party: Database["public"]["Enums"]["contract_party"]
          created_at: string
          created_by: string | null
          currency: string
          deadline_at: string | null
          desk_contract: Database["public"]["Enums"]["contract_party"]
          dispatch_mode: Database["public"]["Enums"]["dispatch_mode"]
          distance_auto_km: number | null
          distance_km: number | null
          distance_source: Database["public"]["Enums"]["distance_source"]
          group_released_at: string | null
          group_until: string | null
          group_vehicle_ids: string[] | null
          haul_kind: Database["public"]["Enums"]["haul_kind"]
          id: string
          invoice_ref: string | null
          invoiced_at: string | null
          ldm: number | null
          material_code: string | null
          order_type: Database["public"]["Enums"]["order_type"]
          paid_at: string | null
          planned_qty: number | null
          planned_volume_m3: number | null
          pricing_mode: string
          published_at: string | null
          rate_cents: number | null
          rate_per_km_cents: number | null
          ref: string
          required_body: string | null
          required_loading: string[]
          route_bounds: Json | null
          route_computed_at: string | null
          route_fingerprint: string | null
          route_geometry: string | null
          semi_features: string[]
          settled_at: string | null
          shipper_company_id: string
          shipper_company_kind: Database["public"]["Enums"]["party_role"]
          shipper_fee_bps: number | null
          shipper_ref: string | null
          site_pricing: Database["public"]["Enums"]["site_pricing"] | null
          site_rate_cents: number | null
          status: Database["public"]["Enums"]["order_status"]
          terms_document_id: string | null
          tipper_config: string | null
          track_token: string | null
          trailer: string | null
          trailer_plate: string | null
          updated_at: string
          waiting: Json
          waiting_cents: number
        }
        SetofOptions: {
          from: "*"
          to: "orders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      quote_offer: {
        Args: {
          p_combo_id: string | null
          p_note?: string
          p_order_id: string
          p_price_cents: number
          p_vehicle_id: string | null
        }
        Returns: Database["public"]["Tables"]["orders"]["Row"]
      }
      rate_order: {
        Args: { p_comment?: string; p_order_id: string; p_score: number }
        Returns: {
          carrier_company_id: string
          comment: string | null
          created_at: string
          order_id: string
          rated_by: string | null
          score: number
          shipper_company_id: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "order_ratings"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      reconcile_scheduler_calls: { Args: never; Returns: number }
      record_incident: {
        Args: {
          p_fingerprint: string
          p_kind: string
          p_message: string
          p_path?: string
          p_severity: Database["public"]["Enums"]["incident_severity"]
          p_source: string
          p_sqlstate?: string
        }
        Returns: number
      }
      record_vehicle_check: { Args: { p_check: Json }; Returns: string }
      remove_company_member: { Args: { p_user_id: string }; Returns: string }
      remove_stop: {
        Args: { p_stop_id: string }
        Returns: {
          acknowledged_at: string | null
          acknowledged_by: string | null
          actor_company_id: string | null
          actor_id: string | null
          actor_name: string | null
          actor_side: string | null
          changes: Json
          created_at: string
          driver_seen_at: string | null
          id: number
          kind: Database["public"]["Enums"]["amendment_kind"]
          order_id: string
          proposal_status: string | null
          reason: string | null
          stop_id: string | null
          stop_label: string | null
          stop_role: Database["public"]["Enums"]["stop_role"] | null
        }
        SetofOptions: {
          from: "*"
          to: "order_amendments"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      reprice_order: {
        Args: {
          p_distance_km: number
          p_order_id: string
          p_rate_cents: number
        }
        Returns: {
          assigned_company_id: string | null
          assigned_driver_id: string | null
          assigned_trailer_id: string | null
          assigned_vehicle_id: string | null
          billing: Database["public"]["Enums"]["billing_status"]
          chosen_offer_id: string | null
          closed_at: string | null
          comment: string | null
          commission_bps: number | null
          container_feet: number | null
          contract_party: Database["public"]["Enums"]["contract_party"]
          created_at: string
          created_by: string | null
          currency: string
          deadline_at: string | null
          desk_contract: Database["public"]["Enums"]["contract_party"]
          dispatch_mode: Database["public"]["Enums"]["dispatch_mode"]
          distance_auto_km: number | null
          distance_km: number | null
          distance_source: Database["public"]["Enums"]["distance_source"]
          group_released_at: string | null
          group_until: string | null
          group_vehicle_ids: string[] | null
          haul_kind: Database["public"]["Enums"]["haul_kind"]
          id: string
          invoice_ref: string | null
          invoiced_at: string | null
          ldm: number | null
          material_code: string | null
          order_type: Database["public"]["Enums"]["order_type"]
          paid_at: string | null
          planned_qty: number | null
          planned_volume_m3: number | null
          pricing_mode: string
          published_at: string | null
          rate_cents: number | null
          rate_per_km_cents: number | null
          ref: string
          required_body: string | null
          required_loading: string[]
          route_bounds: Json | null
          route_computed_at: string | null
          route_fingerprint: string | null
          route_geometry: string | null
          semi_features: string[]
          settled_at: string | null
          shipper_company_id: string
          shipper_company_kind: Database["public"]["Enums"]["party_role"]
          shipper_fee_bps: number | null
          shipper_ref: string | null
          site_pricing: Database["public"]["Enums"]["site_pricing"] | null
          site_rate_cents: number | null
          status: Database["public"]["Enums"]["order_status"]
          terms_document_id: string | null
          tipper_config: string | null
          track_token: string | null
          trailer: string | null
          trailer_plate: string | null
          updated_at: string
          waiting: Json
          waiting_cents: number
        }
        SetofOptions: {
          from: "*"
          to: "orders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      request_exchange_connection: {
        Args: { p_provider: string }
        Returns: undefined
      }
      resolve_change_request: {
        Args: { p_amendment_id?: number; p_id: string; p_resolution: string }
        Returns: undefined
      }
      respond_price_proposal: {
        Args: { p_accept: boolean; p_amendment_id: number }
        Returns: undefined
      }
      restore_driver: { Args: { p_driver_id: string }; Returns: undefined }
      retention_defect_candidates: {
        Args: { p_limit?: number }
        Returns: {
          id: string
          storage_path: string
        }[]
      }
      retention_fleet_orphans: {
        Args: { p_limit?: number }
        Returns: {
          name: string
        }[]
      }
      retention_space_report_candidates: {
        Args: { p_limit?: number }
        Returns: {
          id: string
          photo_path: string
        }[]
      }
      retention_expense_candidates: {
        Args: { p_limit?: number }
        Returns: {
          id: string
          storage_path: string
        }[]
      }
      retention_incident_candidates: {
        Args: { p_limit?: number }
        Returns: {
          id: string
          photos: string[]
        }[]
      }
      retention_purge_place_ratings: { Args: { p_limit?: number }; Returns: number }
      retention_fuel_candidates: {
        Args: { p_limit?: number }
        Returns: {
          id: string
          kind: string
          storage_path: string
        }[]
      }
      retention_photo_candidates: {
        Args: { p_limit?: number }
        Returns: {
          id: string
          storage_path: string
        }[]
      }
      retention_purge_inspections: {
        Args: { p_limit?: number }
        Returns: number
      }
      review_company_document: {
        Args: { p_decision: string; p_document_id: string; p_note?: string }
        Returns: {
          cmr_covered: boolean | null
          company_id: string
          file_name: string
          id: string
          insurer: string | null
          is_current: boolean
          issued_on: string | null
          kind: Database["public"]["Enums"]["document_kind"]
          limit_currency: string | null
          limit_event_cents: number | null
          limit_year_cents: number | null
          mime_type: string
          policy_number: string | null
          review_note: string | null
          review_status: string
          reviewed_at: string | null
          reviewed_by: string | null
          size_bytes: number
          storage_path: string
          terms: string | null
          territory: string | null
          uploaded_at: string
          uploaded_by: string | null
          valid_until: string | null
        }
        SetofOptions: {
          from: "*"
          to: "company_documents"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      revoke_verification: {
        Args: { p_company_id: string; p_note?: string }
        Returns: undefined
      }
      role_privileges: {
        Args: { p_role: string }
        Returns: {
          object: string
          privilege: string
        }[]
      }
      rotate_order_inbox_address: { Args: never; Returns: string }
      run_scheduled_job: { Args: { p_job: string }; Returns: Json }
      save_freight_invoice: {
        Args: {
          p_amount_cents: number
          p_currency: string
          p_due_on: string
          p_issued_on: string
          p_number: string
          p_order_id: string
          p_send_to: string
        }
        Returns: string
      }
      scheduler_health: { Args: never; Returns: Json }
      sensitive_changes_pending: {
        Args: { p_limit?: number }
        Returns: {
          actor_is_operator: boolean
          actor_name: string
          changed_at: string
          company_id: string
          company_language: string
          company_name: string
          contact_email: string
          field: string
          id: number
          member_emails: string[]
          new_value: string
          notify_old_email: string
          old_value: string
        }[]
      }
      set_billing: {
        Args: {
          p_invoice_ref?: string
          p_next: Database["public"]["Enums"]["billing_status"]
          p_order_id: string
        }
        Returns: {
          carrier_invoice_id: string | null
          assigned_company_id: string | null
          assigned_driver_id: string | null
          assigned_trailer_id: string | null
          assigned_vehicle_id: string | null
          billing: Database["public"]["Enums"]["billing_status"]
          chosen_offer_id: string | null
          closed_at: string | null
          comment: string | null
          commission_bps: number | null
          container_feet: number | null
          contract_party: Database["public"]["Enums"]["contract_party"]
          created_at: string
          created_by: string | null
          currency: string
          deadline_at: string | null
          desk_contract: Database["public"]["Enums"]["contract_party"]
          dispatch_mode: Database["public"]["Enums"]["dispatch_mode"]
          distance_auto_km: number | null
          distance_km: number | null
          distance_source: Database["public"]["Enums"]["distance_source"]
          group_released_at: string | null
          group_until: string | null
          group_vehicle_ids: string[] | null
          haul_kind: Database["public"]["Enums"]["haul_kind"]
          id: string
          invoice_ref: string | null
          invoiced_at: string | null
          ldm: number | null
          material_code: string | null
          order_type: Database["public"]["Enums"]["order_type"]
          paid_at: string | null
          planned_qty: number | null
          planned_volume_m3: number | null
          pricing_mode: string
          published_at: string | null
          rate_cents: number | null
          rate_per_km_cents: number | null
          ref: string
          required_body: string | null
          required_loading: string[]
          route_bounds: Json | null
          route_computed_at: string | null
          route_fingerprint: string | null
          route_geometry: string | null
          semi_features: string[]
          settled_at: string | null
          shipper_company_id: string
          shipper_company_kind: Database["public"]["Enums"]["party_role"]
          shipper_fee_bps: number | null
          shipper_ref: string | null
          site_pricing: Database["public"]["Enums"]["site_pricing"] | null
          site_rate_cents: number | null
          status: Database["public"]["Enums"]["order_status"]
          terms_document_id: string | null
          tipper_config: string | null
          track_token: string | null
          trailer: string | null
          trailer_plate: string | null
          updated_at: string
          waiting: Json
          waiting_cents: number
        }
        SetofOptions: {
          from: "*"
          to: "orders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      set_claim_status: {
        Args: {
          p_claim_id: string
          p_note?: string
          p_status: Database["public"]["Enums"]["claim_status"]
        }
        Returns: {
          against_company_id: string
          amount_cents: number | null
          created_at: string
          description: string
          filed_by: string | null
          filed_by_company_id: string
          filed_by_role: Database["public"]["Enums"]["party_role"]
          id: string
          kind: Database["public"]["Enums"]["claim_kind"]
          mirrored_at: string | null
          mirrored_to: string | null
          order_id: string
          ref: string
          resolution: string | null
          resolved_at: string | null
          resolved_by: string | null
          status: Database["public"]["Enums"]["claim_status"]
          stop_id: string | null
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "claims"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      set_company_partnership: {
        Args: {
          p_company_id: string
          p_mode: Database["public"]["Enums"]["partnership_mode"]
        }
        Returns: undefined
      }
      set_active_role: {
        Args: { p_role: Database["public"]["Enums"]["party_role"] }
        Returns: Database["public"]["Enums"]["party_role"]
      }
      partner_me: {
        Args: { p_partner_id?: string }
        Returns: {
          active: boolean
          billing_email: string
          business_id: string
          code: string
          commission_bps: number
          commission_months: number
          contract_end: string | null
          contract_start: string | null
          country: string
          id: string
          legal_name: string
          vat_number: string | null
        }[]
      }
      partner_override_fee_lines: {
        Args: { p_partner_id?: string }
        Returns: {
          active_vehicles: number
          commission_bps: number
          commission_months: number
          company_id: string
          company_name: string
          fee_id: string
          kind: string
          month: string
          net_cents: number
          paid_on: string
          sub_partner: string
        }[]
      }
      partner_override_refund_lines: {
        Args: { p_partner_id?: string }
        Returns: {
          company_id: string
          credit_note_id: string
          fee_id: string
          kind: string
          month: string
          net_cents: number
          recorded_on: string
        }[]
      }
      partner_sub_partners: {
        Args: { p_partner_id?: string }
        Returns: {
          active: boolean
          clients: number
          code: string
          country: string
          created_on: string
          legal_name: string
          override_bps: number
          partner_id: string
        }[]
      }
      partner_activities_list: { Args: { p_partner_id?: string }; Returns: Database["public"]["Tables"]["partner_activities"]["Row"][]; SetofOptions: { from: "*"; to: "partner_activities"; isOneToOne: false; isSetofReturn: true } }
      partner_applications_pending: { Args: never; Returns: number }
      partner_delete_activity: { Args: { p_id: string }; Returns: undefined }
      partner_month_kpis: { Args: { p_months?: number; p_partner_id?: string }; Returns: Json }
      partner_save_activity: {
        Args: {
          p_channel: string
          p_contact_person: string | null
          p_fleet_size: number | null
          p_happened_on: string
          p_id: string | null
          p_kind: string
          p_next_step: string | null
          p_next_step_on: string | null
          p_notes: string | null
          p_outcome: string
          p_prospect_country: string | null
          p_prospect_name: string
        }
        Returns: string
      }
      partner_clients: {
        Args: { p_partner_id?: string }
        Returns: {
          applied_on: string
          approved_on: string | null
          attributed_at: string | null
          company_id: string
          country: string
          name: string
          status: string
        }[]
      }
      partner_fee_lines: {
        Args: { p_partner_id?: string }
        Returns: {
          active_vehicles: number
          commission_bps: number
          commission_months: number
          company_id: string
          fee_id: string
          kind: string
          month: string
          net_cents: number
          paid_on: string
        }[]
      }
      partner_payouts_list: {
        Args: { p_partner_id?: string }
        Returns: {
          amount_cents: number
          id: string
          paid_on: string
          partner_invoice_number: string
        }[]
      }
      admin_review_partner_application: {
        Args: {
          p_approve: boolean
          p_code?: string
          p_commission_bps?: number
          p_commission_months?: number
          p_id: string
          p_note?: string
        }
        Returns: string
      }
      admin_set_partner_parent: {
        Args: { p_override_bps: number; p_parent_id: string | null; p_partner_id: string }
        Returns: undefined
      }
      admin_set_partner_targets: {
        Args: {
          p_companies: number | null
          p_meetings: number | null
          p_offers: number | null
          p_partner_id: string
          p_vehicles: number | null
        }
        Returns: undefined
      }
      admin_save_partner: {
        Args: {
          p_active: boolean
          p_billing_email: string
          p_business_id: string
          p_code: string
          p_commission_bps: number
          p_commission_months: number
          p_contract_end: string | null
          p_contract_start: string | null
          p_country: string
          p_id: string | null
          p_legal_name: string
          p_notes: string | null
          p_vat_number: string | null
        }
        Returns: string
      }
      admin_add_partner_member: {
        Args: { p_email: string; p_partner_id: string; p_user_id: string }
        Returns: undefined
      }
      admin_remove_partner_member: {
        Args: { p_partner_id: string; p_user_id: string }
        Returns: undefined
      }
      admin_set_company_partner: {
        Args: { p_company_id: string; p_note?: string | null; p_partner_id: string | null }
        Returns: undefined
      }
      admin_record_partner_payout: {
        Args: {
          p_amount_cents: number
          p_invoice_number: string
          p_note?: string | null
          p_paid_on: string
          p_partner_id: string
        }
        Returns: string
      }
      admin_delete_partner_payout: {
        Args: { p_payout_id: string }
        Returns: undefined
      }
      admin_set_company_role: {
        Args: {
          p_company_id: string
          p_enabled: boolean
          p_note: string
          p_role: Database["public"]["Enums"]["party_role"]
        }
        Returns: undefined
      }
      admin_allow_order_resale: {
        Args: { p_note: string; p_order_id: string }
        Returns: undefined
      }
      set_company_test: {
        Args: { p_company_id: string; p_test: boolean }
        Returns: undefined
      }
      set_driver_language: { Args: { p_language: string }; Returns: undefined }
      set_order_inbox_senders: {
        Args: { p_senders: string[] }
        Returns: string[]
      }
      set_order_pricing: {
        Args: { p_mode: string; p_order_id: string; p_per_km_cents: number }
        Returns: undefined
      }
      set_own_partnership: {
        Args: { p_mode: Database["public"]["Enums"]["partnership_mode"] }
        Returns: string
      }
      set_runtime_config: {
        Args: { p_key: string; p_note?: string; p_value: string }
        Returns: Json
      }
      set_shipper_link: {
        Args: { p_allow: boolean; p_shipper_id: string }
        Returns: undefined
      }
      set_stop_eta: {
        Args: {
          p_eta: string
          p_source?: Database["public"]["Enums"]["eta_source"]
          p_stop_id: string
        }
        Returns: {
          address: string
          arrived_at: string | null
          arrived_lat: number | null
          arrived_lon: number | null
          cargo_weight_kg: number | null
          city: string
          company_name: string | null
          completed_accuracy_m: number | null
          completed_at: string | null
          completed_lat: number | null
          completed_lon: number | null
          consignee: string | null
          contact_name: string | null
          contact_phone: string | null
          country: string | null
          created_at: string
          damage_note: string | null
          eta_at: string | null
          eta_source: Database["public"]["Enums"]["eta_source"] | null
          eta_updated_at: string | null
          external_ref: string | null
          geocode_score: number | null
          id: string
          lat: number | null
          leg_distance_m: number | null
          leg_duration_s: number | null
          lon: number | null
          note: string | null
          order_id: string
          place_kind: Database["public"]["Enums"]["place_kind"] | null
          place_name: string | null
          role: Database["public"]["Enums"]["stop_role"]
          scheduled_date: string | null
          scheduled_time: string | null
          seal_required: boolean | null
          sequence: number
          trailer_loaded: boolean | null
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "order_stops"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      set_subscription_paid: {
        Args: { p_fee_id: string; p_paid: boolean }
        Returns: undefined
      }
      settlement_period: {
        Args: { p_moment?: string }
        Returns: {
          invoice_due: string
          payout_due: string
          period_end: string
          period_start: string
        }[]
      }
      shipper_edit_order: {
        Args: { p_order_id: string; p_patch: Json; p_reason?: string }
        Returns: Database["public"]["Tables"]["orders"]["Row"]
      }
      shipper_freight_invoices: {
        Args: never
        Returns: {
          amount_cents: number
          carrier_name: string
          currency: string
          due_on: string
          id: string
          issued_on: string
          number: string
          order_id: string
          order_ref: string
          paid_at: string
          paid_confirmed_at: string
          paid_marked_side: string
        }[]
      }
      shipper_sites_waiting: {
        Args: never
        Returns: {
          address: string
          city: string
          median_minutes: number
          my_stops: number
          over_hour_pct: number
          place_name: string
          samples: number
        }[]
      }
      shipper_order_carriers: {
        Args: { p_order_ids: string[] }
        Returns: {
          carrier_bic: string
          carrier_business_id: string
          carrier_iban: string
          carrier_id: string
          carrier_name: string
          order_id: string
        }[]
      }
      shipper_trip_trailers: {
        Args: { p_order_ids: string[] }
        Returns: {
          body_type: Database["public"]["Enums"]["body_type"]
          kind: Database["public"]["Enums"]["trailer_kind"]
          order_id: string
          plate: string
        }[]
      }
      shipper_trust: {
        Args: { p_company_ids: string[] }
        Returns: {
          avg_days_late: number
          bank_changed_at: string
          company_id: string
          country: string
          done_12m: number
          first_done_at: string
          freight_avg_days_late: number
          freight_invoices_count: number
          freight_overdue: number
          freight_paid_late: number
          freight_paid_on_time: number
          invoiced_count: number
          on_platform_since: string
          overdue_count: number
          paid_late: number
          paid_on_time: number
          register_extract_approved: boolean
          register_extract_issued_on: string
          register_extract_valid_until: string
          registered_on: string
          registry_checked_at: string
          registry_prepayment: boolean
          registry_situations: string[]
          registry_vat: boolean
          registry_verdict: string
          reports_late: number
          reports_on_time: number
          reports_unpaid: number
          signatory_approved: boolean
          signatory_issued_on: string
          signatory_valid_until: string
          tax_debt_approved: boolean
          tax_debt_issued_on: string
          tax_debt_valid_until: string
          vat_certificate_approved: boolean
          vat_certificate_issued_on: string
          vat_certificate_valid_until: string
        }[]
      }
      site_foreman_approve: {
        Args: {
          p_day_id: string
          p_name: string
          p_note?: string
          p_token: string
        }
        Returns: undefined
      }
      site_foreman_view: { Args: { p_token: string }; Returns: Json }
      stop_waiting_typical: {
        Args: { p_stop_ids: string[] }
        Returns: {
          median_minutes: number
          over_hour_pct: number
          samples: number
          stop_id: string
        }[]
      }
      store_route: {
        Args: { p_order_id: string; p_route: Json }
        Returns: {
          assigned_company_id: string | null
          assigned_driver_id: string | null
          assigned_trailer_id: string | null
          assigned_vehicle_id: string | null
          billing: Database["public"]["Enums"]["billing_status"]
          chosen_offer_id: string | null
          closed_at: string | null
          comment: string | null
          commission_bps: number | null
          container_feet: number | null
          contract_party: Database["public"]["Enums"]["contract_party"]
          created_at: string
          created_by: string | null
          currency: string
          deadline_at: string | null
          desk_contract: Database["public"]["Enums"]["contract_party"]
          dispatch_mode: Database["public"]["Enums"]["dispatch_mode"]
          distance_auto_km: number | null
          distance_km: number | null
          distance_source: Database["public"]["Enums"]["distance_source"]
          group_released_at: string | null
          group_until: string | null
          group_vehicle_ids: string[] | null
          haul_kind: Database["public"]["Enums"]["haul_kind"]
          id: string
          invoice_ref: string | null
          invoiced_at: string | null
          ldm: number | null
          material_code: string | null
          order_type: Database["public"]["Enums"]["order_type"]
          paid_at: string | null
          planned_qty: number | null
          planned_volume_m3: number | null
          pricing_mode: string
          published_at: string | null
          rate_cents: number | null
          rate_per_km_cents: number | null
          ref: string
          required_body: string | null
          required_loading: string[]
          route_bounds: Json | null
          route_computed_at: string | null
          route_fingerprint: string | null
          route_geometry: string | null
          semi_features: string[]
          settled_at: string | null
          shipper_company_id: string
          shipper_company_kind: Database["public"]["Enums"]["party_role"]
          shipper_fee_bps: number | null
          shipper_ref: string | null
          site_pricing: Database["public"]["Enums"]["site_pricing"] | null
          site_rate_cents: number | null
          status: Database["public"]["Enums"]["order_status"]
          terms_document_id: string | null
          tipper_config: string | null
          track_token: string | null
          trailer: string | null
          trailer_plate: string | null
          updated_at: string
          waiting: Json
          waiting_cents: number
        }
        SetofOptions: {
          from: "*"
          to: "orders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      submit_support_message: {
        Args: { p_body: string; p_subject: string }
        Returns: number
      }
      submit_vehicle: {
        Args: { p_vehicle_id: string }
        Returns: {
          access: Database["public"]["Enums"]["vehicle_access"]
          adr: boolean
          approved_at: string | null
          axles: number
          base_city: string
          base_country: string | null
          base_lat: number | null
          base_lon: number | null
          body_type: Database["public"]["Enums"]["body_type"] | null
          body_volume_m3: number | null
          cab_color: string | null
          company_id: string
          company_kind: Database["public"]["Enums"]["party_role"]
          container_feet: number[]
          coupling_distance_m: number | null
          created_at: string
          driver_name: string | null
          euro_class: Database["public"]["Enums"]["euro_class"]
          gross_max_kg: number | null
          id: string
          inner_height_m: number | null
          inner_length_m: number | null
          inner_width_m: number | null
          languages: string[]
          ldm: number | null
          loading: string[]
          make: string
          payload_kg: number | null
          plate: string
          reefer: boolean
          reefer_inspection_until: string | null
          rejected_at: string | null
          rejection_reason: string | null
          side_loading: boolean
          submitted_at: string | null
          tail_lift: boolean
          tare_kg: number | null
          updated_at: string
          vehicle_class: Database["public"]["Enums"]["vehicle_class"]
          whatsapp: string | null
        }
        SetofOptions: {
          from: "*"
          to: "vehicles"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      subscription_fees_overview: {
        Args: never
        Returns: {
          active_vehicles: number
          carrier_country: string
          carrier_email: string
          carrier_id: string
          carrier_name: string
          deducted_cents: number
          fee_id: string
          gross_cents: number
          invoice_number: string
          invoiced_on: string
          month: string
          net_cents: number
          open_cents: number
          paid_at: string
          partnership: Database["public"]["Enums"]["partnership_mode"]
          unit_cents: number
          vat_bps: number
        }[]
      }
      take_order: {
        Args: { p_order_id: string; p_vehicle_id: string }
        Returns: {
          assigned_company_id: string | null
          assigned_driver_id: string | null
          assigned_trailer_id: string | null
          assigned_vehicle_id: string | null
          billing: Database["public"]["Enums"]["billing_status"]
          chosen_offer_id: string | null
          closed_at: string | null
          comment: string | null
          commission_bps: number | null
          container_feet: number | null
          contract_party: Database["public"]["Enums"]["contract_party"]
          created_at: string
          created_by: string | null
          currency: string
          deadline_at: string | null
          desk_contract: Database["public"]["Enums"]["contract_party"]
          dispatch_mode: Database["public"]["Enums"]["dispatch_mode"]
          distance_auto_km: number | null
          distance_km: number | null
          distance_source: Database["public"]["Enums"]["distance_source"]
          group_released_at: string | null
          group_until: string | null
          group_vehicle_ids: string[] | null
          haul_kind: Database["public"]["Enums"]["haul_kind"]
          id: string
          invoice_ref: string | null
          invoiced_at: string | null
          ldm: number | null
          material_code: string | null
          order_type: Database["public"]["Enums"]["order_type"]
          paid_at: string | null
          planned_qty: number | null
          planned_volume_m3: number | null
          pricing_mode: string
          published_at: string | null
          rate_cents: number | null
          rate_per_km_cents: number | null
          ref: string
          required_body: string | null
          required_loading: string[]
          route_bounds: Json | null
          route_computed_at: string | null
          route_fingerprint: string | null
          route_geometry: string | null
          semi_features: string[]
          settled_at: string | null
          shipper_company_id: string
          shipper_company_kind: Database["public"]["Enums"]["party_role"]
          shipper_fee_bps: number | null
          shipper_ref: string | null
          site_pricing: Database["public"]["Enums"]["site_pricing"] | null
          site_rate_cents: number | null
          status: Database["public"]["Enums"]["order_status"]
          terms_document_id: string | null
          tipper_config: string | null
          track_token: string | null
          trailer: string | null
          trailer_plate: string | null
          updated_at: string
          waiting: Json
          waiting_cents: number
        }
        SetofOptions: {
          from: "*"
          to: "orders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      take_order_combo: {
        Args: { p_combo_id: string; p_order_id: string }
        Returns: {
          assigned_company_id: string | null
          assigned_driver_id: string | null
          assigned_trailer_id: string | null
          assigned_vehicle_id: string | null
          billing: Database["public"]["Enums"]["billing_status"]
          chosen_offer_id: string | null
          closed_at: string | null
          comment: string | null
          commission_bps: number | null
          container_feet: number | null
          contract_party: Database["public"]["Enums"]["contract_party"]
          created_at: string
          created_by: string | null
          currency: string
          deadline_at: string | null
          desk_contract: Database["public"]["Enums"]["contract_party"]
          dispatch_mode: Database["public"]["Enums"]["dispatch_mode"]
          distance_auto_km: number | null
          distance_km: number | null
          distance_source: Database["public"]["Enums"]["distance_source"]
          group_released_at: string | null
          group_until: string | null
          group_vehicle_ids: string[] | null
          haul_kind: Database["public"]["Enums"]["haul_kind"]
          id: string
          invoice_ref: string | null
          invoiced_at: string | null
          ldm: number | null
          material_code: string | null
          order_type: Database["public"]["Enums"]["order_type"]
          paid_at: string | null
          planned_qty: number | null
          planned_volume_m3: number | null
          pricing_mode: string
          published_at: string | null
          rate_cents: number | null
          rate_per_km_cents: number | null
          ref: string
          required_body: string | null
          required_loading: string[]
          route_bounds: Json | null
          route_computed_at: string | null
          route_fingerprint: string | null
          route_geometry: string | null
          semi_features: string[]
          settled_at: string | null
          shipper_company_id: string
          shipper_company_kind: Database["public"]["Enums"]["party_role"]
          shipper_fee_bps: number | null
          shipper_ref: string | null
          site_pricing: Database["public"]["Enums"]["site_pricing"] | null
          site_rate_cents: number | null
          status: Database["public"]["Enums"]["order_status"]
          terms_document_id: string | null
          tipper_config: string | null
          track_token: string | null
          trailer: string | null
          trailer_plate: string | null
          updated_at: string
          waiting: Json
          waiting_cents: number
        }
        SetofOptions: {
          from: "*"
          to: "orders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      telematics_fuel_add: {
        Args: { p_events: Json; p_vehicle: string }
        Returns: Json
      }
      tipper_order_summary: { Args: { p_order_id: string }; Returns: Json }
      training_sync: { Args: { p_cards: Json }; Returns: number }
      auth_user_by_email: {
        Args: { p_email: string }
        Returns: {
          company_id: string | null
          has_profile: boolean
          is_driver: boolean
          user_id: string
        }[]
      }
      trust_registry_due: {
        Args: { p_limit?: number }
        Returns: {
          business_id: string
          country: string
          id: string
          name: string
          vat_number: string
        }[]
      }
      two_step_users: {
        Args: { p_company_id?: string }
        Returns: {
          user_id: string
        }[]
      }
      uncomplete_stop: {
        Args: { p_stop_id: string }
        Returns: {
          address: string
          arrived_at: string | null
          arrived_lat: number | null
          arrived_lon: number | null
          cargo_weight_kg: number | null
          city: string
          company_name: string | null
          completed_accuracy_m: number | null
          completed_at: string | null
          completed_lat: number | null
          completed_lon: number | null
          consignee: string | null
          contact_name: string | null
          contact_phone: string | null
          country: string | null
          created_at: string
          damage_note: string | null
          eta_at: string | null
          eta_source: Database["public"]["Enums"]["eta_source"] | null
          eta_updated_at: string | null
          external_ref: string | null
          geocode_score: number | null
          id: string
          lat: number | null
          leg_distance_m: number | null
          leg_duration_s: number | null
          lon: number | null
          note: string | null
          order_id: string
          place_kind: Database["public"]["Enums"]["place_kind"] | null
          place_name: string | null
          role: Database["public"]["Enums"]["stop_role"]
          scheduled_date: string | null
          scheduled_time: string | null
          seal_required: boolean | null
          sequence: number
          trailer_loaded: boolean | null
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "order_stops"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      unfreeze_company: {
        Args: { p_company_id: string }
        Returns: {
          activated_at: string | null
          approved_at: string | null
          bic: string | null
          billing_city: string | null
          billing_country: string | null
          billing_email: string | null
          billing_postal_code: string | null
          billing_reference: string | null
          billing_street: string | null
          business_id: string
          client_of: string | null
          contact_email: string
          country: string
          created_at: string
          currency: string
          einvoice_operator: string | null
          einvoice_ovt: string | null
          freeze_reason: string | null
          frozen_at: string | null
          frozen_by: string | null
          iban: string | null
          id: string
          is_test: boolean
          kind: Database["public"]["Enums"]["party_role"]
          language: string
          legal_city: string | null
          legal_country: string | null
          legal_name: string | null
          legal_postal_code: string | null
          legal_street: string | null
          name: string
          partnership: Database["public"]["Enums"]["partnership_mode"] | null
          pending_partnership:
            | Database["public"]["Enums"]["partnership_mode"]
            | null
          pending_partnership_from: string | null
          registry_check: Json | null
          rejected_at: string | null
          rejection_reason: string | null
          shipper_role: Database["public"]["Enums"]["shipper_role"]
          status: Database["public"]["Enums"]["company_status"]
          subscription_fees_from: string | null
          updated_at: string
          vat_number: string | null
          waste_registrations: Json
        }
        SetofOptions: {
          from: "*"
          to: "companies"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      unread_notifications: { Args: never; Returns: number }
      update_quote: {
        Args: { p_note?: string; p_order_id: string; p_price_cents: number }
        Returns: Database["public"]["Tables"]["order_offers"]["Row"]
      }
      update_operator_profile: {
        Args: { p: Json }
        Returns: {
          bank_name: string | null
          bic: string | null
          brand: string
          business_id: string
          city: string
          country: string
          einvoice_operator: string | null
          einvoice_ovt: string | null
          email: string
          iban: string | null
          legal_name: string
          phone: string | null
          postal_code: string
          singleton: boolean
          street: string
          updated_at: string
          updated_by: string | null
          vat_number: string | null
          website: string | null
        }
        SetofOptions: {
          from: "*"
          to: "operator_profile"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      update_scale_site_receiver: {
        Args: {
          p_contact_name: string
          p_contact_phone: string
          p_operator_business_id: string
          p_operator_name: string
          p_postal_code: string
          p_site_id: string
          p_treatment_code: string
        }
        Returns: undefined
      }
      vehicle_check_evidence: { Args: { p_stop_id: string }; Returns: Json }
      verification_badges_for_known: {
        Args: never
        Returns: {
          carrier_id: string
          vehicle_id: string
          verified: boolean
        }[]
      }
      verification_badges_for_offers: {
        Args: { p_order_ids: string[] }
        Returns: {
          offer_id: string
          verified: boolean
        }[]
      }
      verification_expiring_items: {
        Args: { p_days: number }
        Returns: {
          company_id: string
          item: string
          source: string
          valid_until: string
        }[]
      }
      verification_package: { Args: { p_company_id: string }; Returns: Json }
      verification_share_package: { Args: { p_token: string }; Returns: Json }
      weekly_totals: {
        Args: { p_weeks?: number }
        Returns: {
          commission_cents: number
          distance_km: number
          orders_count: number
          payout_cents: number
          rate_cents: number
          shipper_fee_cents: number
          week: string
        }[]
      }
      weigh_ticket_add: {
        Args: {
          p_id: string
          p_job_id: string
          p_load_event_id?: string
          p_mime_type: string
          p_reading?: Json
          p_sha256: string
          p_size_bytes: number
          p_status: string
          p_storage_path: string
        }
        Returns: Json
      }
      weigh_ticket_context: { Args: { p_job_id: string }; Returns: Json }
      withdraw_quote: {
        Args: { p_order_id: string }
        Returns: Database["public"]["Tables"]["orders"]["Row"]
      }
      withdraw_exchange_connection: {
        Args: { p_provider: string }
        Returns: undefined
      }
      withdraw_offer: {
        Args: { p_order_id: string }
        Returns: Database["public"]["Tables"]["orders"]["Row"]
      }
      withdraw_order: {
        Args: { p_order_id: string; p_reason?: string }
        Returns: {
          assigned_company_id: string | null
          assigned_driver_id: string | null
          assigned_trailer_id: string | null
          assigned_vehicle_id: string | null
          billing: Database["public"]["Enums"]["billing_status"]
          chosen_offer_id: string | null
          closed_at: string | null
          comment: string | null
          commission_bps: number | null
          container_feet: number | null
          contract_party: Database["public"]["Enums"]["contract_party"]
          created_at: string
          created_by: string | null
          currency: string
          deadline_at: string | null
          desk_contract: Database["public"]["Enums"]["contract_party"]
          dispatch_mode: Database["public"]["Enums"]["dispatch_mode"]
          distance_auto_km: number | null
          distance_km: number | null
          distance_source: Database["public"]["Enums"]["distance_source"]
          group_released_at: string | null
          group_until: string | null
          group_vehicle_ids: string[] | null
          haul_kind: Database["public"]["Enums"]["haul_kind"]
          id: string
          invoice_ref: string | null
          invoiced_at: string | null
          ldm: number | null
          material_code: string | null
          order_type: Database["public"]["Enums"]["order_type"]
          paid_at: string | null
          planned_qty: number | null
          planned_volume_m3: number | null
          pricing_mode: string
          published_at: string | null
          rate_cents: number | null
          rate_per_km_cents: number | null
          ref: string
          required_body: string | null
          required_loading: string[]
          route_bounds: Json | null
          route_computed_at: string | null
          route_fingerprint: string | null
          route_geometry: string | null
          semi_features: string[]
          settled_at: string | null
          shipper_company_id: string
          shipper_company_kind: Database["public"]["Enums"]["party_role"]
          shipper_fee_bps: number | null
          shipper_ref: string | null
          site_pricing: Database["public"]["Enums"]["site_pricing"] | null
          site_rate_cents: number | null
          status: Database["public"]["Enums"]["order_status"]
          terms_document_id: string | null
          tipper_config: string | null
          track_token: string | null
          trailer: string | null
          trailer_plate: string | null
          updated_at: string
          waiting: Json
          waiting_cents: number
        }
        SetofOptions: {
          from: "*"
          to: "orders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
    }
    Enums: {
      amendment_kind:
        | "STOP_ADDED"
        | "STOP_CHANGED"
        | "STOP_REMOVED"
        | "ORDER_REPRICED"
        | "ORDER_CANCELLED"
        | "ORDER_RELEASED"
        | "ASSIGNMENT_CHANGED"
        | "PRICE_PROPOSED"
        | "ORDER_EDITED"
      api_scope: "READ" | "WRITE"
      billing_status: "PENDING" | "INVOICED" | "PAID" | "SETTLED"
      body_type:
        | "TIPPER"
        | "CASSETTE"
        | "FLATBED"
        | "CONTAINER"
        | "CURTAIN"
        | "BOX"
        | "TANK"
        | "OTHER"
        | "REEFER"
        | "ISOTHERM"
        | "LOWBED"
      chat_audience: "DRIVER" | "CARRIER" | "SHIPPER" | "ADMIN"
      chat_channel: "WEB" | "WHATSAPP"
      chat_sender: "USER" | "AGENT" | "OPERATOR"
      claim_event_kind: "CREATED" | "COMMENT" | "STATUS" | "ATTACHMENT"
      claim_kind:
        | "CARGO_DAMAGE"
        | "SHORTAGE"
        | "DOWNTIME"
        | "DEVIATION"
        | "OTHER"
      claim_status: "OPEN" | "IN_REVIEW" | "RESOLVED" | "REJECTED"
      company_status: "PENDING" | "APPROVED" | "ACTIVE" | "REJECTED"
      contract_party: "RAHTIS" | "CARRIER"
      direct_outcome: "PENDING" | "ACCEPTED" | "DECLINED" | "WITHDRAWN"
      dispatch_mode: "DESK" | "DIRECT"
      distance_source: "MANUAL" | "AUTO"
      document_kind:
        | "CARRIER_LICENSE"
        | "INSURANCE"
        | "FORWARDER_INSURANCE"
        | "FORWARDER_LICENSE"
        | "REGISTER_EXTRACT"
        | "TAX_DEBT_CERTIFICATE"
        | "VAT_CERTIFICATE"
        | "SIGNATORY_AUTHORITY"
      driver_certificate_type:
        | "CODE95"
        | "ADR_BASIC"
        | "ADR_TANK"
        | "ADR_CLASS1"
        | "ADR_CLASS7"
        | "TYOTURVA"
        | "EA1"
        | "TIETURVA1"
        | "TACHO_CARD"
      driver_status: "ACTIVE" | "ARCHIVED"
      email_status: "PENDING" | "SENT" | "FAILED" | "SKIPPED"
      eta_source: "ROUTE" | "TRAFFIC" | "CARRIER" | "DRIVER"
      euro_class: "EURO_4" | "EURO_5" | "EURO_6"
      haul_branch: "UNIT" | "EXPRESS" | "TIPPER"
      haul_kind: "TRAILER" | "CONTAINER" | "VAN" | "TRUCK" | "SEMI" | "TIPPER"
      incident_severity: "WARN" | "ERROR" | "FATAL"
      incident_status: "OPEN" | "ACKED" | "RESOLVED"
      invoice_kind: "TRANSPORT" | "SUBSCRIPTION"
      legal_kind:
        | "TERMS"
        | "PRIVACY"
        | "CARRIER_AGREEMENT"
        | "SHIPPER_AGREEMENT"
      legal_status: "DRAFT" | "ACTIVE" | "ARCHIVED"
      link_status: "OFFERED" | "ACTIVE" | "REVOKED"
      notification_kind:
        | "ORDER"
        | "BILLING"
        | "MODERATION"
        | "REPORT"
        | "ADMIN_MESSAGE"
        | "CLAIM"
        | "DRIVER"
        | "SECURITY"
        | "FLEET"
      offer_origin: "DESK" | "DIRECT"
      order_status:
        | "DRAFT"
        | "OPEN"
        | "REQUESTED"
        | "AWAIT_DRIVER"
        | "IN_PROGRESS"
        | "DONE"
        | "CANCELLED"
      order_type: "TRAILER_SWAP" | "ROUND_TRIP" | "ONE_WAY"
      partnership_mode: "SUBCONTRACTOR" | "SUBSCRIBER"
      party_role: "CARRIER" | "SHIPPER" | "ADMIN"
      pay_model:
        | "PER_KM"
        | "TRIP_PERCENT"
        | "FLAT_HOURLY"
        | "TES"
        | "DAY_NET"
        | "MONTHLY_NET"
        | "PER_TRIP"
      photo_subject:
        | "TRAILER"
        | "CARGO"
        | "SEAL"
        | "DOCUMENT"
        | "OTHER"
        | "SIGNATURE"
      place_kind: "PORT" | "TERMINAL" | "PARKING" | "ADDRESS"
      report_kind: "WEEK" | "PERIOD" | "SUBSCRIPTION"
      shift_source: "APP" | "MANUAL"
      shipper_role: "FORWARDER" | "CARGO_OWNER"
      site_pricing: "HOUR" | "LOAD" | "TONNE"
      stop_role:
        | "PICKUP"
        | "DELIVERY"
        | "EXTRA_LOAD"
        | "EXTRA_UNLOAD"
        | "CONTINUATION"
        | "TRAILER_RETURN"
      trailer_kind: "SEMI" | "FULL" | "CENTER_AXLE"
      trip_document_kind:
        | "CMR"
        | "LOADING_PHOTO"
        | "UNLOADING_PHOTO"
        | "DAMAGE_PHOTO"
      trip_document_source: "CABINET" | "DRIVER_APP"
      trip_phase: "PICKUP" | "DELIVERY"
      vehicle_access: "DRAFT" | "PENDING" | "APPROVED" | "REJECTED"
      vehicle_class: "TRACTOR" | "VAN" | "TRUCK" | "TIPPER"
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
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      amendment_kind: [
        "STOP_ADDED",
        "STOP_CHANGED",
        "STOP_REMOVED",
        "ORDER_REPRICED",
        "ORDER_CANCELLED",
        "ORDER_RELEASED",
        "ASSIGNMENT_CHANGED",
        "PRICE_PROPOSED",
        "ORDER_EDITED",
      ],
      api_scope: ["READ", "WRITE"],
      billing_status: ["PENDING", "INVOICED", "PAID", "SETTLED"],
      body_type: [
        "TIPPER",
        "CASSETTE",
        "FLATBED",
        "CONTAINER",
        "CURTAIN",
        "BOX",
        "TANK",
        "OTHER",
        "REEFER",
        "ISOTHERM",
        "LOWBED",
      ],
      chat_audience: ["DRIVER", "CARRIER", "SHIPPER", "ADMIN"],
      chat_channel: ["WEB", "WHATSAPP"],
      chat_sender: ["USER", "AGENT", "OPERATOR"],
      claim_event_kind: ["CREATED", "COMMENT", "STATUS", "ATTACHMENT"],
      claim_kind: [
        "CARGO_DAMAGE",
        "SHORTAGE",
        "DOWNTIME",
        "DEVIATION",
        "OTHER",
      ],
      claim_status: ["OPEN", "IN_REVIEW", "RESOLVED", "REJECTED"],
      company_status: ["PENDING", "APPROVED", "ACTIVE", "REJECTED"],
      contract_party: ["RAHTIS", "CARRIER"],
      direct_outcome: ["PENDING", "ACCEPTED", "DECLINED", "WITHDRAWN"],
      dispatch_mode: ["DESK", "DIRECT"],
      distance_source: ["MANUAL", "AUTO"],
      document_kind: [
        "CARRIER_LICENSE",
        "INSURANCE",
        "FORWARDER_INSURANCE",
        "FORWARDER_LICENSE",
        "REGISTER_EXTRACT",
        "TAX_DEBT_CERTIFICATE",
        "VAT_CERTIFICATE",
        "SIGNATORY_AUTHORITY",
      ],
      driver_certificate_type: [
        "CODE95",
        "ADR_BASIC",
        "ADR_TANK",
        "ADR_CLASS1",
        "ADR_CLASS7",
        "TYOTURVA",
        "EA1",
        "TIETURVA1",
        "TACHO_CARD",
      ],
      driver_status: ["ACTIVE", "ARCHIVED"],
      email_status: ["PENDING", "SENT", "FAILED", "SKIPPED"],
      eta_source: ["ROUTE", "TRAFFIC", "CARRIER", "DRIVER"],
      euro_class: ["EURO_4", "EURO_5", "EURO_6"],
      haul_branch: ["UNIT", "EXPRESS", "TIPPER"],
      haul_kind: ["TRAILER", "CONTAINER", "VAN", "TRUCK", "SEMI", "TIPPER"],
      incident_severity: ["WARN", "ERROR", "FATAL"],
      incident_status: ["OPEN", "ACKED", "RESOLVED"],
      invoice_kind: ["TRANSPORT", "SUBSCRIPTION"],
      legal_kind: [
        "TERMS",
        "PRIVACY",
        "CARRIER_AGREEMENT",
        "SHIPPER_AGREEMENT",
      ],
      legal_status: ["DRAFT", "ACTIVE", "ARCHIVED"],
      link_status: ["OFFERED", "ACTIVE", "REVOKED"],
      notification_kind: [
        "ORDER",
        "BILLING",
        "MODERATION",
        "REPORT",
        "ADMIN_MESSAGE",
        "CLAIM",
        "DRIVER",
        "SECURITY",
        "FLEET",
      ],
      offer_origin: ["DESK", "DIRECT"],
      order_status: [
        "DRAFT",
        "OPEN",
        "REQUESTED",
        "AWAIT_DRIVER",
        "IN_PROGRESS",
        "DONE",
        "CANCELLED",
      ],
      order_type: ["TRAILER_SWAP", "ROUND_TRIP", "ONE_WAY"],
      partnership_mode: ["SUBCONTRACTOR", "SUBSCRIBER"],
      party_role: ["CARRIER", "SHIPPER", "ADMIN"],
      pay_model: [
        "PER_KM",
        "TRIP_PERCENT",
        "FLAT_HOURLY",
        "TES",
        "DAY_NET",
        "MONTHLY_NET",
        "PER_TRIP",
      ],
      photo_subject: [
        "TRAILER",
        "CARGO",
        "SEAL",
        "DOCUMENT",
        "OTHER",
        "SIGNATURE",
      ],
      place_kind: ["PORT", "TERMINAL", "PARKING", "ADDRESS"],
      report_kind: ["WEEK", "PERIOD", "SUBSCRIPTION"],
      shift_source: ["APP", "MANUAL"],
      shipper_role: ["FORWARDER", "CARGO_OWNER"],
      site_pricing: ["HOUR", "LOAD", "TONNE"],
      stop_role: [
        "PICKUP",
        "DELIVERY",
        "EXTRA_LOAD",
        "EXTRA_UNLOAD",
        "CONTINUATION",
        "TRAILER_RETURN",
      ],
      trailer_kind: ["SEMI", "FULL", "CENTER_AXLE"],
      trip_document_kind: [
        "CMR",
        "LOADING_PHOTO",
        "UNLOADING_PHOTO",
        "DAMAGE_PHOTO",
      ],
      trip_document_source: ["CABINET", "DRIVER_APP"],
      trip_phase: ["PICKUP", "DELIVERY"],
      vehicle_access: ["DRAFT", "PENDING", "APPROVED", "REJECTED"],
      vehicle_class: ["TRACTOR", "VAN", "TRUCK", "TIPPER"],
    },
  },
} as const
