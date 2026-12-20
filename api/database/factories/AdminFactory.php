<?php

namespace Database\Factories;

use App\Models\Admin;

/**
 * @extends AccountFactory<Admin>
 */
class AdminFactory extends AccountFactory
{
    protected $model = Admin::class;
}
