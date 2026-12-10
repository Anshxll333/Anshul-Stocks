CREATE TABLE "analysis_history" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"file_id" integer,
	"conversation_id" integer,
	"analysis_type" varchar(100) NOT NULL,
	"input" text,
	"output" text,
	"result" text NOT NULL,
	"confidence" varchar(20),
	"processing_time" integer,
	"model" varchar(100),
	"status" varchar(50) DEFAULT 'completed' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "company_profiles" (
	"id" serial PRIMARY KEY NOT NULL,
	"company_id" integer NOT NULL,
	"website" varchar(255),
	"isin" varchar(50),
	"headquarter" varchar(255),
	"ceo" varchar(255),
	"employee_count" integer,
	"business_summary" text,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "conversations" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"title" varchar(255) DEFAULT 'New Conversation' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "financial_metrics" (
	"id" serial PRIMARY KEY NOT NULL,
	"symbol" varchar(50) NOT NULL,
	"revenue_cr" numeric(18, 2),
	"net_profit_cr" numeric(18, 2),
	"eps" numeric(10, 4),
	"book_value" numeric(12, 2),
	"pe_ratio" numeric(10, 2),
	"pb_ratio" numeric(10, 2),
	"roe" numeric(6, 2),
	"roce" numeric(6, 2),
	"debt_to_equity" numeric(8, 2),
	"current_ratio" numeric(8, 2),
	"operating_margin" numeric(6, 2),
	"net_margin" numeric(6, 2),
	"free_cash_flow_cr" numeric(18, 2),
	"enterprise_value_cr" numeric(18, 2),
	"dividend_yield" numeric(6, 2),
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "financial_metrics_symbol_unique" UNIQUE("symbol")
);
--> statement-breakpoint
CREATE TABLE "ipo_data" (
	"id" serial PRIMARY KEY NOT NULL,
	"company_name" varchar(255) NOT NULL,
	"symbol" varchar(50),
	"exchange" varchar(50) DEFAULT 'NSE/BSE',
	"ipo_type" varchar(50),
	"details_url" text,
	"logo_url" text,
	"exchanges" varchar(255),
	"issue_price" numeric(12, 2),
	"price_band" varchar(255),
	"price_range" varchar(255),
	"issue_upper_price" numeric(12, 2),
	"lot_size" integer,
	"min_investment" numeric(12, 2),
	"issue_size_cr" numeric(15, 2),
	"total_issue_size" numeric(15, 2),
	"fresh_issue" numeric(15, 2),
	"offer_for_sale" numeric(15, 2),
	"open_date" varchar(50),
	"close_date" varchar(50),
	"listing_date" varchar(50),
	"upi_mandate_deadline" varchar(50),
	"allotment_finalization" varchar(50),
	"refund_initiation" varchar(50),
	"share_credit" varchar(50),
	"mandate_end_date" varchar(50),
	"lock_in_end_date_anchor_50" varchar(50),
	"lock_in_end_date_anchor_remaining" varchar(50),
	"registrar" varchar(255),
	"retail_quota" varchar(100),
	"qib_quota" varchar(100),
	"nii_quota" varchar(100),
	"retail_sub" numeric(8, 2),
	"qib_sub" numeric(8, 2),
	"nii_sub" numeric(8, 2),
	"total_sub" numeric(8, 2),
	"inst_reserved" numeric(12, 2),
	"inst_applied" numeric(12, 2),
	"inst_sub" numeric(8, 2),
	"nii_reserved" numeric(12, 2),
	"nii_applied" numeric(12, 2),
	"retail_reserved" numeric(12, 2),
	"retail_applied" numeric(12, 2),
	"total_reserved" numeric(12, 2),
	"total_applied" numeric(12, 2),
	"gmp" numeric(10, 2),
	"gmp_gain_percent" numeric(8, 2),
	"gmp_date" varchar(50),
	"gmp_source" text,
	"gmp_trends" text,
	"listing_gain_percent" numeric(8, 2),
	"status" varchar(50) DEFAULT 'upcoming' NOT NULL,
	"about_company" text,
	"strengths" text,
	"risks" text,
	"drhp_link" text,
	"rhp_link" text,
	"utilization_of_proceeds" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_synced_at" timestamp with time zone,
	CONSTRAINT "ipo_data_symbol_unique" UNIQUE("symbol")
);
--> statement-breakpoint
CREATE TABLE "market_quotes" (
	"id" serial PRIMARY KEY NOT NULL,
	"symbol" varchar(50) NOT NULL,
	"current_price" numeric(12, 2) NOT NULL,
	"open" numeric(12, 2) NOT NULL,
	"high" numeric(12, 2) NOT NULL,
	"low" numeric(12, 2) NOT NULL,
	"close" numeric(12, 2) NOT NULL,
	"volume" integer NOT NULL,
	"change" numeric(12, 2),
	"change_percent" numeric(8, 2),
	"timestamp" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "market_quotes_symbol_unique" UNIQUE("symbol")
);
--> statement-breakpoint
CREATE TABLE "messages" (
	"id" serial PRIMARY KEY NOT NULL,
	"conversation_id" integer NOT NULL,
	"role" varchar(50) NOT NULL,
	"content" text NOT NULL,
	"model" varchar(100),
	"status" varchar(50) DEFAULT 'completed' NOT NULL,
	"token_count" integer,
	"response_time" integer,
	"metadata" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "news_articles" (
	"id" serial PRIMARY KEY NOT NULL,
	"headline" text NOT NULL,
	"summary" text,
	"source" varchar(255) NOT NULL,
	"url" text,
	"published_at" timestamp with time zone NOT NULL,
	"symbols" text,
	"sentiment" varchar(50) DEFAULT 'neutral',
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "notes" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"title" varchar(255) NOT NULL,
	"content" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "provider_cache" (
	"id" serial PRIMARY KEY NOT NULL,
	"cache_key" varchar(255) NOT NULL,
	"provider_source" varchar(100) NOT NULL,
	"payload" text NOT NULL,
	"provider_version" varchar(50) DEFAULT 'v1',
	"schema_version" varchar(50) DEFAULT 'v1',
	"etag" varchar(255),
	"response_hash" varchar(64),
	"validation_status" varchar(50) DEFAULT 'valid' NOT NULL,
	"fetched_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"status" varchar(50) DEFAULT 'valid' NOT NULL,
	CONSTRAINT "provider_cache_cache_key_unique" UNIQUE("cache_key")
);
--> statement-breakpoint
CREATE TABLE "provider_requests" (
	"id" serial PRIMARY KEY NOT NULL,
	"provider_name" varchar(100) NOT NULL,
	"endpoint" varchar(255) NOT NULL,
	"status" varchar(50) NOT NULL,
	"latency_ms" integer NOT NULL,
	"request_id" varchar(100),
	"timestamp" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "uploaded_files" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"conversation_id" integer,
	"filename" varchar(255) NOT NULL,
	"original_name" varchar(255) NOT NULL,
	"mime_type" varchar(100) NOT NULL,
	"file_type" varchar(50) DEFAULT 'screenshot' NOT NULL,
	"processing_status" varchar(50) DEFAULT 'pending' NOT NULL,
	"width" integer,
	"height" integer,
	"checksum" varchar(64),
	"size_bytes" integer NOT NULL,
	"filepath" text NOT NULL,
	"metadata" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "watchlist_items" (
	"id" serial PRIMARY KEY NOT NULL,
	"watchlist_id" integer NOT NULL,
	"symbol" varchar(50) NOT NULL,
	"notes" text,
	"added_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "watchlists" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"name" varchar(255) NOT NULL,
	"description" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "financials" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "ipo" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "news" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "prices" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
DROP TABLE "financials" CASCADE;--> statement-breakpoint
DROP TABLE "ipo" CASCADE;--> statement-breakpoint
DROP TABLE "news" CASCADE;--> statement-breakpoint
DROP TABLE "prices" CASCADE;--> statement-breakpoint
DROP INDEX "sector_idx";--> statement-breakpoint
DROP INDEX "industry_idx";--> statement-breakpoint
DROP INDEX "exchange_idx";--> statement-breakpoint
DROP INDEX "status_idx";--> statement-breakpoint
ALTER TABLE "companies" ALTER COLUMN "exchange" SET DEFAULT 'NSE';--> statement-breakpoint
ALTER TABLE "companies" ADD COLUMN "market_cap_cr" numeric(18, 2);--> statement-breakpoint
ALTER TABLE "companies" ADD COLUMN "high_52" numeric(12, 2);--> statement-breakpoint
ALTER TABLE "companies" ADD COLUMN "low_52" numeric(12, 2);--> statement-breakpoint
ALTER TABLE "companies" ADD COLUMN "volume" integer;--> statement-breakpoint
ALTER TABLE "analysis_history" ADD CONSTRAINT "analysis_history_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "analysis_history" ADD CONSTRAINT "analysis_history_file_id_uploaded_files_id_fk" FOREIGN KEY ("file_id") REFERENCES "public"."uploaded_files"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "analysis_history" ADD CONSTRAINT "analysis_history_conversation_id_conversations_id_fk" FOREIGN KEY ("conversation_id") REFERENCES "public"."conversations"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "company_profiles" ADD CONSTRAINT "company_profiles_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "conversations" ADD CONSTRAINT "conversations_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "messages" ADD CONSTRAINT "messages_conversation_id_conversations_id_fk" FOREIGN KEY ("conversation_id") REFERENCES "public"."conversations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notes" ADD CONSTRAINT "notes_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "uploaded_files" ADD CONSTRAINT "uploaded_files_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "uploaded_files" ADD CONSTRAINT "uploaded_files_conversation_id_conversations_id_fk" FOREIGN KEY ("conversation_id") REFERENCES "public"."conversations"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "watchlist_items" ADD CONSTRAINT "watchlist_items_watchlist_id_watchlists_id_fk" FOREIGN KEY ("watchlist_id") REFERENCES "public"."watchlists"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "watchlists" ADD CONSTRAINT "watchlists_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "analysis_user_id_idx" ON "analysis_history" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "analysis_type_idx" ON "analysis_history" USING btree ("analysis_type");--> statement-breakpoint
CREATE INDEX "conv_user_id_idx" ON "conversations" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "fin_symbol_idx" ON "financial_metrics" USING btree ("symbol");--> statement-breakpoint
CREATE INDEX "ipo_company_idx" ON "ipo_data" USING btree ("company_name");--> statement-breakpoint
CREATE INDEX "ipo_status_idx" ON "ipo_data" USING btree ("status");--> statement-breakpoint
CREATE INDEX "quote_symbol_idx" ON "market_quotes" USING btree ("symbol");--> statement-breakpoint
CREATE INDEX "msg_conv_id_idx" ON "messages" USING btree ("conversation_id");--> statement-breakpoint
CREATE INDEX "msg_status_idx" ON "messages" USING btree ("status");--> statement-breakpoint
CREATE INDEX "news_published_idx" ON "news_articles" USING btree ("published_at");--> statement-breakpoint
CREATE INDEX "note_user_id_idx" ON "notes" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "cache_key_idx" ON "provider_cache" USING btree ("cache_key");--> statement-breakpoint
CREATE INDEX "cache_expires_at_idx" ON "provider_cache" USING btree ("expires_at");--> statement-breakpoint
CREATE INDEX "req_provider_idx" ON "provider_requests" USING btree ("provider_name");--> statement-breakpoint
CREATE INDEX "file_user_id_idx" ON "uploaded_files" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "file_conv_id_idx" ON "uploaded_files" USING btree ("conversation_id");--> statement-breakpoint
CREATE INDEX "file_status_idx" ON "uploaded_files" USING btree ("processing_status");--> statement-breakpoint
CREATE INDEX "item_watchlist_id_idx" ON "watchlist_items" USING btree ("watchlist_id");--> statement-breakpoint
CREATE INDEX "item_symbol_idx" ON "watchlist_items" USING btree ("symbol");--> statement-breakpoint
CREATE INDEX "watchlist_user_id_idx" ON "watchlists" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "company_symbol_idx" ON "companies" USING btree ("symbol");--> statement-breakpoint
CREATE INDEX "company_sector_idx" ON "companies" USING btree ("sector");--> statement-breakpoint
ALTER TABLE "companies" DROP COLUMN "market_cap";--> statement-breakpoint
ALTER TABLE "companies" DROP COLUMN "isin";--> statement-breakpoint
ALTER TABLE "companies" DROP COLUMN "website";