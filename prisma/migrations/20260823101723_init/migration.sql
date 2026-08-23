-- CreateEnum
CREATE TYPE "inventory_type" AS ENUM ('purchase', 'sale', 'return', 'adjustment', 'damage');

-- CreateEnum
CREATE TYPE "payment_method_enum" AS ENUM ('cash', 'mpesa');

-- CreateEnum
CREATE TYPE "payment_status_enum" AS ENUM ('paid', 'pending', 'failed', 'refunded');

-- CreateEnum
CREATE TYPE "petty_cash_type" AS ENUM ('IN', 'OUT');

-- CreateEnum
CREATE TYPE "product_status" AS ENUM ('active', 'inactive', 'discontinued');

-- CreateEnum
CREATE TYPE "purchase_status" AS ENUM ('pending', 'received', 'cancelled');

-- CreateEnum
CREATE TYPE "return_status" AS ENUM ('pending', 'approved', 'rejected', 'completed');

-- CreateEnum
CREATE TYPE "user_role" AS ENUM ('superadmin', 'admin', 'staff');

-- CreateTable
CREATE TABLE "category" (
    "id" UUID NOT NULL,
    "name" VARCHAR,
    "description" TEXT,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "category_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "email_verification" (
    "id" UUID NOT NULL,
    "user_id" UUID,
    "verification_code" TEXT,
    "expires_at" TIMESTAMP(6),
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "email_verification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inventory" (
    "id" UUID NOT NULL,
    "product_id" UUID,
    "stock_quantity" BIGINT,
    "minimum_stock" BIGINT,
    "updated_at" TIMESTAMP(6),

    CONSTRAINT "inventory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inventory_tracking" (
    "id" UUID NOT NULL,
    "product_id" UUID,
    "user_id" UUID,
    "quantity" BIGINT,
    "transaction_type" "inventory_type",
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "inventory_tracking_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "login_sessions" (
    "id" UUID NOT NULL,
    "user_id" UUID,
    "refresh_token" TEXT,
    "expires_at" TIMESTAMP(6),
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "login_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mpesa_transactions" (
    "id" UUID NOT NULL,
    "payment_id" UUID,
    "phone" TEXT,
    "checkout_request_id" VARCHAR,
    "mpesa_receipt_number" VARCHAR,
    "transaction_date" TIMESTAMP(6),

    CONSTRAINT "mpesa_transactions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "passwords" (
    "id" UUID NOT NULL,
    "user_id" UUID,
    "password_hash" TEXT,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6),

    CONSTRAINT "passwords_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payments" (
    "id" UUID NOT NULL,
    "sale_id" UUID,
    "user_id" UUID,
    "method" "payment_method_enum",
    "amount" DECIMAL,
    "status" "payment_status_enum",
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "payments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "petty_cash" (
    "id" UUID NOT NULL,
    "user_id" UUID,
    "description" TEXT,
    "amount" DECIMAL,
    "type" "petty_cash_type",
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "petty_cash_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "products" (
    "id" UUID NOT NULL,
    "category_id" UUID,
    "supplier_id" UUID,
    "tax_id" UUID,
    "barcode" TEXT,
    "name" VARCHAR,
    "description" TEXT,
    "buying_price" DECIMAL,
    "selling_price" DECIMAL,
    "unit" BIGINT,
    "status" "product_status",
    "image_url" TEXT,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6),

    CONSTRAINT "products_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "purchase_items" (
    "id" UUID NOT NULL,
    "purchase_id" UUID,
    "product_id" UUID,
    "quantity" BIGINT,
    "buying_price" DECIMAL,
    "subtotal" DECIMAL,

    CONSTRAINT "purchase_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "purchases" (
    "id" UUID NOT NULL,
    "supplier_id" UUID,
    "user_id" UUID,
    "invoice_number" VARCHAR,
    "total_amount" DECIMAL,
    "status" "purchase_status",
    "purchase_date" DATE,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "purchases_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "return_items" (
    "id" UUID NOT NULL,
    "return_id" UUID,
    "product_id" UUID,
    "quantity" BIGINT,
    "unit_price" DECIMAL,
    "subtotal" DECIMAL,

    CONSTRAINT "return_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "returns" (
    "id" UUID NOT NULL,
    "sale_id" UUID,
    "user_id" UUID,
    "product_id" UUID,
    "reason" TEXT,
    "refund_amount" DECIMAL,
    "status" "return_status",
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "returns_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sale_items" (
    "id" UUID NOT NULL,
    "sale_id" UUID,
    "product_id" UUID,
    "quantity" BIGINT,
    "unit_price" DECIMAL,
    "subtotal" DECIMAL,

    CONSTRAINT "sale_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sales" (
    "id" UUID NOT NULL,
    "user_id" UUID,
    "subtotal" DECIMAL,
    "discount" DECIMAL,
    "tax" DECIMAL,
    "total" DECIMAL,
    "payment_method" "payment_method_enum",
    "amount_paid" DECIMAL,
    "balance" DECIMAL,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "sales_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "supplier" (
    "id" UUID NOT NULL,
    "comapny_name" VARCHAR,
    "phone" TEXT,
    "email" VARCHAR,
    "address" TEXT,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "supplier_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tax_rates" (
    "id" UUID NOT NULL,
    "name" VARCHAR,
    "rate" DECIMAL,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tax_rates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL,
    "username" VARCHAR,
    "email" VARCHAR NOT NULL,
    "role" "user_role" NOT NULL,
    "is_verified" BOOLEAN DEFAULT false,
    "is_active" BOOLEAN DEFAULT true,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6),

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "idx_email_verification_user_id" ON "email_verification"("user_id");

-- CreateIndex
CREATE INDEX "idx_inventory_product_id" ON "inventory"("product_id");

-- CreateIndex
CREATE INDEX "idx_inventory_tracking_created_at" ON "inventory_tracking"("created_at");

-- CreateIndex
CREATE INDEX "idx_inventory_tracking_product_id" ON "inventory_tracking"("product_id");

-- CreateIndex
CREATE INDEX "idx_inventory_tracking_user_id" ON "inventory_tracking"("user_id");

-- CreateIndex
CREATE INDEX "idx_login_sessions_user_id" ON "login_sessions"("user_id");

-- CreateIndex
CREATE INDEX "idx_mpesa_transactions_payment_id" ON "mpesa_transactions"("payment_id");

-- CreateIndex
CREATE INDEX "idx_mpesa_transactions_receipt_number" ON "mpesa_transactions"("mpesa_receipt_number");

-- CreateIndex
CREATE INDEX "idx_passwords_user_id" ON "passwords"("user_id");

-- CreateIndex
CREATE INDEX "idx_payments_sale_id" ON "payments"("sale_id");

-- CreateIndex
CREATE INDEX "idx_payments_status" ON "payments"("status");

-- CreateIndex
CREATE INDEX "idx_payments_user_id" ON "payments"("user_id");

-- CreateIndex
CREATE INDEX "idx_petty_cash_created_at" ON "petty_cash"("created_at");

-- CreateIndex
CREATE INDEX "idx_petty_cash_type" ON "petty_cash"("type");

-- CreateIndex
CREATE INDEX "idx_petty_cash_user_id" ON "petty_cash"("user_id");

-- CreateIndex
CREATE INDEX "idx_products_barcode" ON "products"("barcode");

-- CreateIndex
CREATE INDEX "idx_products_category_id" ON "products"("category_id");

-- CreateIndex
CREATE INDEX "idx_products_status" ON "products"("status");

-- CreateIndex
CREATE INDEX "idx_products_supplier_id" ON "products"("supplier_id");

-- CreateIndex
CREATE INDEX "idx_products_tax_id" ON "products"("tax_id");

-- CreateIndex
CREATE INDEX "idx_purchase_items_product_id" ON "purchase_items"("product_id");

-- CreateIndex
CREATE INDEX "idx_purchase_items_purchase_id" ON "purchase_items"("purchase_id");

-- CreateIndex
CREATE INDEX "idx_purchases_created_at" ON "purchases"("created_at");

-- CreateIndex
CREATE INDEX "idx_purchases_status" ON "purchases"("status");

-- CreateIndex
CREATE INDEX "idx_purchases_supplier_id" ON "purchases"("supplier_id");

-- CreateIndex
CREATE INDEX "idx_purchases_user_id" ON "purchases"("user_id");

-- CreateIndex
CREATE INDEX "idx_return_items_product_id" ON "return_items"("product_id");

-- CreateIndex
CREATE INDEX "idx_return_items_return_id" ON "return_items"("return_id");

-- CreateIndex
CREATE INDEX "idx_returns_product_id" ON "returns"("product_id");

-- CreateIndex
CREATE INDEX "idx_returns_sale_id" ON "returns"("sale_id");

-- CreateIndex
CREATE INDEX "idx_returns_status" ON "returns"("status");

-- CreateIndex
CREATE INDEX "idx_returns_user_id" ON "returns"("user_id");

-- CreateIndex
CREATE INDEX "idx_sale_items_product_id" ON "sale_items"("product_id");

-- CreateIndex
CREATE INDEX "idx_sale_items_sale_id" ON "sale_items"("sale_id");

-- CreateIndex
CREATE INDEX "idx_sales_created_at" ON "sales"("created_at");

-- CreateIndex
CREATE INDEX "idx_sales_payment_method" ON "sales"("payment_method");

-- CreateIndex
CREATE INDEX "idx_sales_user_id" ON "sales"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- AddForeignKey
ALTER TABLE "email_verification" ADD CONSTRAINT "email_verification_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "inventory" ADD CONSTRAINT "inventory_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "inventory_tracking" ADD CONSTRAINT "inventory_tracking_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "inventory_tracking" ADD CONSTRAINT "inventory_tracking_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "login_sessions" ADD CONSTRAINT "login_sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "mpesa_transactions" ADD CONSTRAINT "mpesa_transactions_payment_id_fkey" FOREIGN KEY ("payment_id") REFERENCES "payments"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "passwords" ADD CONSTRAINT "passwords_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_sale_id_fkey" FOREIGN KEY ("sale_id") REFERENCES "sales"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "petty_cash" ADD CONSTRAINT "petty_cash_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "products" ADD CONSTRAINT "products_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "category"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "products" ADD CONSTRAINT "products_supplier_id_fkey" FOREIGN KEY ("supplier_id") REFERENCES "supplier"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "products" ADD CONSTRAINT "products_tax_id_fkey" FOREIGN KEY ("tax_id") REFERENCES "tax_rates"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "purchase_items" ADD CONSTRAINT "purchase_items_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "purchase_items" ADD CONSTRAINT "purchase_items_purchase_id_fkey" FOREIGN KEY ("purchase_id") REFERENCES "purchases"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "purchases" ADD CONSTRAINT "purchases_supplier_id_fkey" FOREIGN KEY ("supplier_id") REFERENCES "supplier"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "purchases" ADD CONSTRAINT "purchases_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "return_items" ADD CONSTRAINT "return_items_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "return_items" ADD CONSTRAINT "return_items_return_id_fkey" FOREIGN KEY ("return_id") REFERENCES "returns"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "returns" ADD CONSTRAINT "returns_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "returns" ADD CONSTRAINT "returns_sale_id_fkey" FOREIGN KEY ("sale_id") REFERENCES "sales"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "returns" ADD CONSTRAINT "returns_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "sale_items" ADD CONSTRAINT "sale_items_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "sale_items" ADD CONSTRAINT "sale_items_sale_id_fkey" FOREIGN KEY ("sale_id") REFERENCES "sales"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "sales" ADD CONSTRAINT "sales_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;
