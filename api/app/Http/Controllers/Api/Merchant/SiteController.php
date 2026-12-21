<?php

namespace App\Http\Controllers\Api\Merchant;

use App\Http\Controllers\Controller;
use App\Http\Requests\Merchant\UpdateSiteRequest;
use App\Http\Resources\MerchantSiteResource;
use App\Models\Merchant;
use App\Models\MerchantSite;
use App\Support\MerchantStore;
use App\Support\PromoSiteContent;

class SiteController extends Controller
{
    public function show(): MerchantSiteResource
    {
        return MerchantSiteResource::make($this->site());
    }

    public function update(UpdateSiteRequest $request): MerchantSiteResource
    {
        $site = $this->site();
        $site->update([
            'content' => PromoSiteContent::sanitize($request->validated('content')),
        ]);

        return MerchantSiteResource::make($site->refresh()->load('merchant.stores'));
    }

    private function site(): MerchantSite
    {
        $merchant = Merchant::query()
            ->with(['settings', 'stores'])
            ->findOrFail(MerchantStore::merchantId());

        $site = $merchant->site()->firstOrCreate([
            'merchant_id' => $merchant->id,
        ], [
            'content' => PromoSiteContent::defaults(),
        ]);

        $site->setRelation('merchant', $merchant);

        return $site;
    }
}
