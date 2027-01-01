package com.idpromth.app;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.net.Uri;
import android.os.Bundle;
import android.util.Log;

import androidx.browser.customtabs.CustomTabColorSchemeParams;
import androidx.browser.customtabs.CustomTabsIntent;

public final class MainActivity extends Activity {
    private static final String TAG = "IdpromLaunch";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        openEditor();
    }

    private void openEditor() {
        Uri editorUrl = Uri.parse(getString(R.string.launch_url));
        CustomTabColorSchemeParams colors = new CustomTabColorSchemeParams.Builder()
                .setToolbarColor(getColor(R.color.idprom_purple))
                .build();
        CustomTabsIntent tab = new CustomTabsIntent.Builder()
                .setShowTitle(true)
                .setDefaultColorSchemeParams(colors)
                .build();

        try {
            // Android can also open this HTTPS intent in a regular browser without Custom Tabs.
            tab.launchUrl(this, editorUrl);
            finish();
        } catch (ActivityNotFoundException | SecurityException exception) {
            Log.w(TAG, "No browser could open the editor", exception);
            setContentView(R.layout.browser_unavailable);
            findViewById(R.id.retry_open_editor).setOnClickListener(view -> openEditor());
        }
    }
}
