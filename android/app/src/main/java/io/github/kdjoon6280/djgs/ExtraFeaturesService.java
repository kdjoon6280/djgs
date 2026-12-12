package io.github.kdjoon6280.djgs;

import com.google.androidbrowserhelper.playbilling.digitalgoods.DigitalGoodsRequestHandler;
import com.google.androidbrowserhelper.trusted.DelegationService;

/** 구글 플레이 결제: 웹 게임의 결제 요청(Digital Goods API)을 Play 결제로 넘긴다. */
public class ExtraFeaturesService extends DelegationService {
    @Override
    public void onCreate() {
        super.onCreate();
        registerExtraCommandHandler(new DigitalGoodsRequestHandler(getApplicationContext()));
    }
}
