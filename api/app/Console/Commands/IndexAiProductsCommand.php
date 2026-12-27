<?php

namespace App\Console\Commands;

use App\Models\Merchant;
use App\Models\MerchantAiSettings;
use App\Models\Store;
use App\Services\Ai\ProductKnowledge;
use Illuminate\Console\Command;

class IndexAiProductsCommand extends Command
{
    protected $signature = 'ai:index-products
                            {merchant? : Merchant id or key}
                            {--store= : Store id or domain}';

    protected $description = 'Build product embeddings for the Telegram AI consultant';

    public function handle(ProductKnowledge $knowledge): int
    {
        $merchants = Merchant::query()
            ->when($this->argument('merchant'), function ($query): void {
                $merchant = (string) $this->argument('merchant');
                $query->where(function ($query) use ($merchant): void {
                    $query->where('key', $merchant);

                    if (ctype_digit($merchant)) {
                        $query->orWhere('id', (int) $merchant);
                    }
                });
            })
            ->orderBy('id')
            ->get();

        if ($merchants->isEmpty()) {
            $this->error('Merchant not found.');

            return self::FAILURE;
        }

        foreach ($merchants as $merchant) {
            $settings = $merchant->aiSettings()->firstOrCreate([], MerchantAiSettings::defaults());

            if (! $settings->canEmbed()) {
                $this->warn("Skip {$merchant->key}: embedding API key is missing.");

                continue;
            }

            $stores = $merchant->stores()
                ->when($this->option('store'), function ($query): void {
                    $store = (string) $this->option('store');
                    $query->where(function ($query) use ($store): void {
                        $query->where('domain', $store);

                        if (ctype_digit($store)) {
                            $query->orWhere('id', (int) $store);
                        }
                    });
                })
                ->orderBy('id')
                ->get();

            foreach ($stores as $store) {
                if (! $store instanceof Store) {
                    continue;
                }

                $result = $knowledge->indexStore($store, $settings);
                $this->info("{$merchant->key} / {$store->name}: indexed {$result['indexed']}, skipped {$result['skipped']}, products {$result['products']}");
            }
        }

        return self::SUCCESS;
    }
}
