<?php

namespace App\Console\Commands;

use App\Models\Merchant;
use App\Models\Store;
use App\Services\Prom\PromProductImporter;
use Illuminate\Console\Command;
use RuntimeException;

class ImportPromProductsCommand extends Command
{
    protected $signature = 'prom:import-products
                            {merchant=domtkani : Merchant key}
                            {--store= : Store domain}
                            {--source=https://domtkanidnepr.prom.ua : Prom shop origin}
                            {--warehouse=Склад : Default warehouse name}
                            {--stock=100 : Receiving quantity for every product}
                            {--refresh-photos : Replace already imported product photos}';

    protected $description = 'Import Prom.ua products, photos, default warehouse and receiving stock';

    public function handle(PromProductImporter $importer): int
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

        $this->info("Importing products into {$merchant->key} / {$store->domain}...");

        $bar = null;

        try {
            $result = $importer->import(
                $store,
                (string) $this->option('source'),
                (string) $this->option('warehouse'),
                (int) $this->option('stock'),
                (bool) $this->option('refresh-photos'),
                function (int $done, int $total) use (&$bar): void {
                    if ($bar === null) {
                        $bar = $this->output->createProgressBar($total);
                        $bar->start();
                    }

                    $bar->setProgress($done);
                },
            );
        } catch (RuntimeException $exception) {
            $bar?->finish();
            $this->newLine();
            $this->error($exception->getMessage());

            return self::FAILURE;
        }

        $bar?->finish();
        $this->newLine(2);

        $this->table(
            ['Total', 'Created', 'Updated', 'Photos', 'Received', 'Skipped', 'Failed', 'Warehouse'],
            [[
                $result['total'],
                $result['created'],
                $result['updated'],
                $result['photos'],
                $result['received'],
                $result['skipped'],
                $result['failed'],
                $result['warehouse_id'],
            ]],
        );

        return $result['failed'] > 0 ? self::FAILURE : self::SUCCESS;
    }
}
