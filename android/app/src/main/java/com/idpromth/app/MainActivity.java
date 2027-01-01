package com.idpromth.app;

import android.annotation.SuppressLint;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.util.Log;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.TextView;
import android.widget.Toast;

import androidx.activity.ComponentActivity;
import androidx.activity.OnBackPressedCallback;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.browser.customtabs.CustomTabColorSchemeParams;
import androidx.browser.customtabs.CustomTabsIntent;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

public final class MainActivity extends ComponentActivity {
    private static final String TAG = "IdpromLaunch";
    private static final String EDITOR_STATE = "editor";
    // The deployed editor targets Chromium 111 as part of Vite's browser baseline.
    private static final int MIN_EDITOR_CHROMIUM_VERSION = 111;
    private static final Pattern CHROMIUM_VERSION = Pattern.compile("\\bChrome/(\\d+)\\.");

    private final ActivityResultLauncher<String[]> photoPicker = registerForActivityResult(
            new ActivityResultContracts.OpenDocument(), uri -> {
                Uri[] selection = uri != null && "content".equals(uri.getScheme())
                        ? new Uri[]{uri}
                        : null;
                completePhotoSelection(selection);
            });

    private final OnBackPressedCallback editorBack = new OnBackPressedCallback(false) {
        @Override
        public void handleOnBackPressed() {
            editor.goBack();
        }
    };

    private Uri editorUrl;
    private FrameLayout container;
    private View loading;
    private View error;
    private WebView editor;
    private ValueCallback<Uri[]> photoSelection;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        editorUrl = Uri.parse(getString(R.string.launch_url));
        if (!getResources().getBoolean(R.bool.embed_editor)) {
            openPreview();
            return;
        }

        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        setContentView(R.layout.editor);
        container = findViewById(R.id.editor_container);
        loading = findViewById(R.id.editor_loading);
        error = findViewById(R.id.editor_error);
        error.setVisibility(View.GONE);
        ViewCompat.setOnApplyWindowInsetsListener(container, (view, insets) -> {
            Insets padding = insets.getInsets(WindowInsetsCompat.Type.systemBars()
                    | WindowInsetsCompat.Type.displayCutout() | WindowInsetsCompat.Type.ime());
            view.setPadding(padding.left, padding.top, padding.right, padding.bottom);
            return insets;
        });
        WindowInsetsControllerCompat systemBars =
                WindowCompat.getInsetsController(getWindow(), container);
        systemBars.setAppearanceLightStatusBars(true);
        systemBars.setAppearanceLightNavigationBars(true);
        getOnBackPressedDispatcher().addCallback(this, editorBack);

        error.findViewById(R.id.retry_open_editor).setOnClickListener(view -> loadEditor(null));
        error.findViewById(R.id.open_in_browser).setOnClickListener(view -> openBrowser(editorUrl));
        loadEditor(savedInstanceState == null ? null : savedInstanceState.getBundle(EDITOR_STATE));
    }

    @SuppressLint("SetJavaScriptEnabled")
    private void loadEditor(Bundle savedEditorState) {
        releaseEditor();
        error.setVisibility(View.GONE);
        loading.setVisibility(View.VISIBLE);
        try {
            editor = new WebView(this);
        } catch (RuntimeException exception) {
            Log.w(TAG, "Could not start the Android web renderer", exception);
            showEditorError();
            return;
        }
        editor.setId(R.id.editor_page);
        WebSettings settings = editor.getSettings();
        Matcher chromium = CHROMIUM_VERSION.matcher(settings.getUserAgentString());
        if (chromium.find() && Integer.parseInt(chromium.group(1)) < MIN_EDITOR_CHROMIUM_VERSION) {
            releaseEditor();
            showEditorError(R.string.editor_update_webview);
            return;
        }
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        editor.setWebChromeClient(new EditorChromeClient());
        editor.setWebViewClient(new EditorNavigation());
        container.addView(editor, 0, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        if (savedEditorState == null || editor.restoreState(savedEditorState) == null) {
            editor.loadUrl(editorUrl.toString());
        }
    }

    private boolean isEditorPage(Uri url) {
        if (!"https".equals(url.getScheme()) || !editorUrl.getHost().equalsIgnoreCase(url.getHost())
                || (url.getPort() != -1 && url.getPort() != 443) || url.getUserInfo() != null) {
            return false;
        }
        String path = url.getEncodedPath();
        return "/android-alpha/".equals(path) || "/android-alpha".equals(path)
                || "/privacy-policy.html".equals(path);
    }

    private void handleLink(Uri url) {
        if ("https".equals(url.getScheme()) && url.getHost() != null && url.getUserInfo() == null) {
            openBrowser(url);
        } else if ("mailto".equals(url.getScheme())) {
            try {
                startActivity(new Intent(Intent.ACTION_SENDTO, url));
            } catch (ActivityNotFoundException | SecurityException exception) {
                Toast.makeText(this, R.string.link_unavailable, Toast.LENGTH_SHORT).show();
            }
        }
    }

    private boolean openBrowser(Uri url) {
        CustomTabColorSchemeParams colors = new CustomTabColorSchemeParams.Builder()
                .setToolbarColor(getColor(R.color.idprom_purple))
                .build();
        CustomTabsIntent tab = new CustomTabsIntent.Builder()
                .setShowTitle(true)
                .setDefaultColorSchemeParams(colors)
                .build();
        try {
            tab.launchUrl(this, url);
            return true;
        } catch (ActivityNotFoundException | SecurityException exception) {
            Toast.makeText(this, R.string.link_unavailable, Toast.LENGTH_SHORT).show();
            return false;
        }
    }

    private void openPreview() {
        if (openBrowser(editorUrl)) {
            finish();
            return;
        }
        setContentView(R.layout.browser_unavailable);
        findViewById(R.id.open_in_browser).setVisibility(View.GONE);
        findViewById(R.id.retry_open_editor).setOnClickListener(view -> openPreview());
    }

    private void showEditorError() {
        showEditorError(R.string.editor_unavailable);
    }

    private void showEditorError(int messageId) {
        TextView message = error.findViewById(R.id.browser_unavailable_message);
        message.setText(messageId);
        loading.setVisibility(View.GONE);
        error.setVisibility(View.VISIBLE);
        if (editor != null) {
            editor.setVisibility(View.INVISIBLE);
        }
        editorBack.setEnabled(false);
    }

    private void completePhotoSelection(Uri[] result) {
        if (photoSelection != null) {
            ValueCallback<Uri[]> callback = photoSelection;
            photoSelection = null;
            callback.onReceiveValue(result);
        }
    }

    private void releaseEditor() {
        completePhotoSelection(null);
        if (editor != null) {
            container.removeView(editor);
            editor.destroy();
            editor = null;
        }
        editorBack.setEnabled(false);
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        if (editor != null && error.getVisibility() != View.VISIBLE) {
            Bundle state = new Bundle();
            editor.saveState(state);
            outState.putBundle(EDITOR_STATE, state);
        }
    }

    @Override
    protected void onDestroy() {
        releaseEditor();
        super.onDestroy();
    }

    private final class EditorNavigation extends WebViewClient {
        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            Uri url = request.getUrl();
            if (!request.isForMainFrame() || isEditorPage(url)) {
                return false;
            }
            if (request.hasGesture()) {
                handleLink(url);
            }
            return true;
        }

        @Override
        public void doUpdateVisitedHistory(WebView view, String url, boolean isReload) {
            editorBack.setEnabled(error.getVisibility() != View.VISIBLE && view.canGoBack());
        }

        @Override
        public void onPageFinished(WebView view, String url) {
            loading.setVisibility(View.GONE);
        }

        @Override
        public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError failure) {
            if (request.isForMainFrame()) {
                showEditorError();
            }
        }

        @Override
        public void onReceivedHttpError(WebView view, WebResourceRequest request, WebResourceResponse failure) {
            if (request.isForMainFrame()) {
                showEditorError();
            }
        }

        @Override
        public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
            releaseEditor();
            showEditorError();
            return true;
        }
    }

    private final class EditorChromeClient extends WebChromeClient {
        @Override
        public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback,
                FileChooserParams params) {
            completePhotoSelection(null);
            photoSelection = callback;
            try {
                photoPicker.launch(new String[]{"image/*"});
            } catch (ActivityNotFoundException | SecurityException exception) {
                completePhotoSelection(null);
                Toast.makeText(MainActivity.this, R.string.photo_picker_unavailable, Toast.LENGTH_SHORT).show();
            }
            return true;
        }
    }
}
