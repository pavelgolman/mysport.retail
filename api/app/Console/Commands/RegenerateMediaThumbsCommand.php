<?php

namespace App\Console\Commands;

use App\Support\MediaThumb;
use Illuminate\Console\Command;

class RegenerateMediaThumbsCommand extends Command
{
    protected $signature = 'media:regenerate-thumbs
                            {--force : Recreate thumbnails even if they already exist}';

    protected $description = 'Regenerate 100px photo thumbnails for products and categories';

    public function handle(): int
    {
        $options = [
            '--only' => [MediaThumb::CONVERSION],
            '--force' => true,
        ];

        if (! $this->option('force')) {
            $options['--only-missing'] = true;
        }

        return $this->call('media-library:regenerate', $options);
    }
}
