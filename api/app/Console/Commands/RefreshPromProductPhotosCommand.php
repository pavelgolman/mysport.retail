<?php

namespace App\Console\Commands;

use App\Models\Merchant;
use App\Models\Store;
use App\Services\Prom\PromProductImporter;
use Illuminate\Console\Command;
use RuntimeException;

class RefreshPromProductPhotosCommand extends Command
{
    protected $signature = 'prom:refresh-product-photos
                            {merchant=domtkani : Merchant key}
                            {--store= : Store domain}
                            {--source=https://domtkanidnepr.prom.ua : Prom shop origin}
                            {--force : Re-download photos even if they are already original size}';

    protected $description = 'Re-download original Prom.ua product photos for already imported products';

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

        $this->info("Refreshing product photos for {$merchant->key} / {$store->domain}...");

        $bar = null;

        try {
            $result = $importer->refreshPhotos(
                $store,
                (string) $this->option('source'),
                function (int $done, int $total) use (&$bar): void {
                    if ($bar === null) {
                        $bar = $this->output->createProgressBar($total);
                        $bar->start();
                    }

                    $bar->setProgress($done);
                },
                (bool) $this->option('force'),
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
            ['Total', 'Updated', 'Skipped', 'Failed'],
            [[
                $result['total'],
                $result['updated'],
                $result['skipped'],
                $result['failed'],
            ]],
        );

        return $result['failed'] > 0 ? self::FAILURE : self::SUCCESS;
    }
}
