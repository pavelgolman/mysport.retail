<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Portable schema for SQLite now and PostgreSQL later.
     */
    public function up(): void
    {
        Schema::create('product_stock_transactions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_stock_id')->constrained('product_stocks')->restrictOnDelete();
            $table->integer('quantity');
            $table->string('type');
            $table->timestamp('created_at')->useCurrent();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('product_stock_transactions');
    }
};
