<?php

namespace App\Console\Commands;

use App\Models\Merchant;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

class MerchantsCommand extends Command
{
    protected $signature = 'merchants
                            {action=list : list, create, update, delete}
                            {id? : Merchant id for update or delete}
                            {--key= : Merchant key}
                            {--name= : Merchant name}
                            {--force : Delete without confirmation}';

    protected $description = 'List, create, update or delete merchants';

    public function handle(): int
    {
        return match ($this->argument('action')) {
            'list' => $this->listMerchants(),
            'create' => $this->createMerchant(),
            'update' => $this->updateMerchant(),
            'delete' => $this->deleteMerchant(),
            default => $this->invalidAction(),
        };
    }

    private function listMerchants(): int
    {
        $rows = Merchant::query()
            ->orderBy('id')
            ->get(['id', 'key', 'name'])
            ->map(fn (Merchant $merchant) => [$merchant->id, $merchant->key, $merchant->name])
            ->all();

        if ($rows === []) {
            $this->info('No merchants.');

            return self::SUCCESS;
        }

        $this->table(['ID', 'Key', 'Name'], $rows);

        return self::SUCCESS;
    }

    private function createMerchant(): int
    {
        $key = $this->option('key') ?: $this->ask('Key');
        $name = $this->option('name') ?: $this->ask('Name');

        $validator = Validator::make(
            ['key' => $key, 'name' => $name],
            [
                'key' => ['required', 'string', 'max:255', 'alpha_dash', 'unique:merchants,key'],
                'name' => ['required', 'string', 'max:255'],
            ],
        );

        if ($validator->fails()) {
            foreach ($validator->errors()->all() as $error) {
                $this->error($error);
            }

            return self::FAILURE;
        }

        $merchant = Merchant::query()->create($validator->validated());

        $this->info("Created merchant #{$merchant->id} ({$merchant->key}).");

        return self::SUCCESS;
    }

    private function updateMerchant(): int
    {
        $merchant = $this->findMerchant();

        if (! $merchant) {
            return self::FAILURE;
        }

        $key = $this->option('key') ?: $this->ask('Key', $merchant->key);
        $name = $this->option('name') ?: $this->ask('Name', $merchant->name);

        $validator = Validator::make(
            ['key' => $key, 'name' => $name],
            [
                'key' => ['required', 'string', 'max:255', 'alpha_dash', Rule::unique('merchants', 'key')->ignore($merchant->id)],
                'name' => ['required', 'string', 'max:255'],
            ],
        );

        if ($validator->fails()) {
            foreach ($validator->errors()->all() as $error) {
                $this->error($error);
            }

            return self::FAILURE;
        }

        $merchant->update($validator->validated());

        $this->info("Updated merchant #{$merchant->id} ({$merchant->key}).");

        return self::SUCCESS;
    }

    private function deleteMerchant(): int
    {
        $merchant = $this->findMerchant();

        if (! $merchant) {
            return self::FAILURE;
        }

        if ($merchant->hasRelatedRecords()) {
            $this->error("Merchant #{$merchant->id} has related records and cannot be deleted.");

            return self::FAILURE;
        }

        if (! $this->option('force') && ! $this->confirm("Delete merchant #{$merchant->id} ({$merchant->key})?")) {
            $this->info('Cancelled.');

            return self::SUCCESS;
        }

        $merchant->delete();

        $this->info("Deleted merchant #{$merchant->id}.");

        return self::SUCCESS;
    }

    private function findMerchant(): ?Merchant
    {
        $id = $this->argument('id') ?: $this->ask('Merchant ID');
        $merchant = Merchant::query()->find($id);

        if (! $merchant) {
            $this->error('Merchant not found.');
        }

        return $merchant;
    }

    private function invalidAction(): int
    {
        $this->error('Unknown action. Use list, create, update or delete.');

        return self::FAILURE;
    }
}
