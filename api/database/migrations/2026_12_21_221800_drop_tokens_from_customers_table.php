<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('customers', function (Blueprint $table) {
            $columns = array_values(array_filter(
                ['guest_token', 'api_token'],
                fn (string $column): bool => Schema::hasColumn('customers', $column),
            ));

            if ($columns !== []) {
                $table->dropColumn($columns);
            }
        });
    }

    public function down(): void
    {
        Schema::table('customers', function (Blueprint $table) {
            if (! Schema::hasColumn('customers', 'guest_token')) {
                $table->string('guest_token', 64)->nullable()->unique();
            }

            if (! Schema::hasColumn('customers', 'api_token')) {
                $table->string('api_token', 64)->nullable()->unique();
            }
        });
    }
};
