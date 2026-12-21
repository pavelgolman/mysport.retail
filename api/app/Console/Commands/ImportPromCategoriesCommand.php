<?php

namespace App\Console\Commands;

use App\Models\Merchant;
use App\Models\Store;
use App\Services\Prom\PromCategoryImporter;
use Illuminate\Console\Command;
use RuntimeException;

class ImportPromCategoriesCommand extends Command
{
    protected $signature = 'prom:import-categories
                            {merchant=domtkani : Merchant key}
                            {--store= : Store domain}
                            {--source=https://domtkanidnepr.prom.ua : Prom shop origin}
                            {--refresh-photos : Replace already imported category photos}';

    protected $description = 'Import Prom.ua category tree and photos into a merchant store';

    public function handle(PromCategoryImporter $importer): int
    {
        $merchant = Merchant::query()->where('key', $this->argument('merchant'))->first();

        if (! $merchant) {
            $this->error('Merchant not found.');

            return self::FAILURE;
        }

        $storeQuery = $merchant->stores();

        if ($this->option('store')) {
            $storeQuery->where('domain', $this->option('store'));
        }

        $stores = $storeQuery->orderBy('id')->get();

        if ($stores->count() !== 1) {
            $this->error($stores->isEmpty()
                ? 'Store not found.'
                : 'Merchant has several stores. Pass --store=domain.');

            return self::FAILURE;
        }

        /** @var Store $store */
        $store = $stores->first();

        $this->info("Importing categories into {$merchant->key} / {$store->domain}...");

        try {
            $result = $importer->import(
                $store,
                (string) $this->option('source'),
                (bool) $this->option('refresh-photos'),
            );
        } catch (RuntimeException $exception) {
            $this->error($exception->getMessage());

            return self::FAILURE;
        }

        $this->table(
            ['Total', 'Created', 'Updated', 'Photos', 'Skipped photos'],
            [[
                $result['total'],
                $result['created'],
                $result['updated'],
                $result['photos'],
                $result['skipped_photos'],
            ]],
        );

        return self::SUCCESS;
    }
}
