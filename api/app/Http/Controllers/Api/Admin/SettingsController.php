<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateSettingsRequest;
use App\Http\Resources\SettingsResource;
use App\Models\Settings;

class SettingsController extends Controller
{
    public function show(): SettingsResource
    {
        return SettingsResource::make(Settings::current());
    }

    public function update(UpdateSettingsRequest $request): SettingsResource
    {
        $settings = Settings::current();
        $settings->update($request->validated());

        return SettingsResource::make($settings->refresh());
    }
}
