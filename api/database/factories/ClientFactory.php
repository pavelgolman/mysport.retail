<?php

namespace Database\Factories;

use App\Models\Client;

/**
 * @extends AccountFactory<Client>
 */
class ClientFactory extends AccountFactory
{
    protected $model = Client::class;
}
