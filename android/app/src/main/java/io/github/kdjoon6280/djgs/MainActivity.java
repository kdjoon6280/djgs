package io.github.kdjoon6280.djgs;

import android.app.Activity;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;

import androidx.browser.customtabs.CustomTabColorSchemeParams;
import androidx.browser.trusted.TrustedWebActivityIntentBuilder;

import com.google.androidbrowserhelper.trusted.TwaLauncher;

/**
 * 대기업총무팀 앱: 게임 주소를 '신뢰할 수 있는 웹 활동(TWA)'으로 연다.
 * 삼성 인터넷이 기본 브라우저여도 크롬으로 열어 다크 모드 색 변경과 구글 로그인 막힘을 피한다.
 */
public class MainActivity extends Activity {
    private static final String URL = "https://kdjoon6280.github.io/djgs/";
    private static final String CHROME = "com.android.chrome";
    private TwaLauncher launcher;
    private boolean launched;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        String provider = installed(CHROME) ? CHROME : null; // 크롬이 없으면 기본 브라우저
        launcher = new TwaLauncher(this, provider);
        CustomTabColorSchemeParams colors = new CustomTabColorSchemeParams.Builder()
                .setToolbarColor(Color.parseColor("#2a2238"))
                .setNavigationBarColor(Color.parseColor("#2a2238"))
                .build();
        TrustedWebActivityIntentBuilder builder = new TrustedWebActivityIntentBuilder(Uri.parse(URL))
                .setDefaultColorSchemeParams(colors);
        launcher.launch(builder, null, null, null);
        launched = true;
    }

    @Override
    protected void onRestart() {
        super.onRestart();
        if (launched) finish(); // 게임 화면에서 뒤로 나오면 앱도 닫는다
    }

    @Override
    protected void onDestroy() {
        super.onDestroy();
        if (launcher != null) launcher.destroy();
    }

    private boolean installed(String pkg) {
        try { getPackageManager().getPackageInfo(pkg, 0); return true; }
        catch (PackageManager.NameNotFoundException e) { return false; }
    }
}
