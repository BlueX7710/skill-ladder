package io.github.bluex7710.skillladder;

import android.Manifest;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

/** Skill Ladder itself: the live site in a WebView, so app updates arrive without a new APK. */
public class MainActivity extends Activity {
    private static final String HOST = "bluex7710.github.io", HOME = "https://" + HOST + "/skill-ladder/";
    private WebView web;
    private PermissionRequest asking;

    private static boolean ours(Uri u) {
        return "https".equals(u.getScheme()) && HOST.equals(u.getHost()) && u.getPath() != null && u.getPath().startsWith("/skill-ladder/");
    }

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        web = new WebView(this);
        web.setBackgroundColor(0xFF0E1518);
        setContentView(web);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false); // lets the camera preview start
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        web.addJavascriptInterface(new Bridge(), "SkillNative");
        web.setWebViewClient(new WebViewClient() {
            // only our own page ever loads here, so nothing else can reach the bridge
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                if (ours(r.getUrl())) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); } catch (ActivityNotFoundException e) { /* no app opens it */ }
                return true;
            }
            @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
                if (r.isForMainFrame()) offline();
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            // live camera only: no file chooser is provided, so the gallery can't be used
            @Override public void onPermissionRequest(PermissionRequest r) {
                boolean video = false;
                for (String x : r.getResources()) video |= PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(x);
                if (!video || !HOST.equals(r.getOrigin().getHost())) { r.deny(); return; }
                if (checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) grant(r);
                else { asking = r; requestPermissions(new String[] { Manifest.permission.CAMERA }, 1); }
            }
        });
        web.loadUrl(HOME);
        told(getIntent());
    }

    private static void grant(PermissionRequest r) { r.grant(new String[] { PermissionRequest.RESOURCE_VIDEO_CAPTURE }); }

    @Override public void onRequestPermissionsResult(int code, String[] p, int[] res) {
        if (asking == null) return;
        if (res.length > 0 && res[0] == PackageManager.PERMISSION_GRANTED) grant(asking); else asking.deny();
        asking = null;
    }

    // without the page you couldn't log a set, so never leave your apps stuck
    private void offline() {
        if (isFinishing()) return;
        new AlertDialog.Builder(this).setTitle("Skill Ladder couldn't load").setMessage("Check your connection and try again.")
            .setPositiveButton("Try again", (d, w) -> web.loadUrl(HOME))
            .setNegativeButton("Pause blocking for 2 hours", (d, w) -> {
                Store.prefs(this).edit().putLong("pause", System.currentTimeMillis() + 2 * 3600000L).apply();
                finish();
            }).show();
    }

    private void told(Intent i) {
        if (i != null && i.getBooleanExtra("blocked", false)) Toast.makeText(this, "Blocked until you train. One set unlocks it.", Toast.LENGTH_LONG).show();
    }

    @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); told(i); }
    @Override protected void onResume() { super.onResume(); web.onResume(); }
    @Override protected void onPause() { web.onPause(); super.onPause(); }
    @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }

    private class Bridge {
        @JavascriptInterface public void sync(String json) {
            if (json != null && json.length() < 2000) Store.prefs(MainActivity.this).edit().putString("plan", json).apply();
        }
        @JavascriptInterface public void openBlocker() {
            runOnUiThread(() -> startActivity(new Intent(MainActivity.this, PickerActivity.class)));
        }
    }
}
