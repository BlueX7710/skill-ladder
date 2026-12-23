package io.github.bluex7710.skillladder;

import android.accessibilityservice.AccessibilityService;
import android.content.Intent;
import android.os.Handler;
import android.os.Looper;
import android.view.accessibility.AccessibilityEvent;

/** Sends you from a blocked app to Skill Ladder while today's session is still open. */
public class BlockService extends AccessibilityService {
    private final Handler handler = new Handler(Looper.getMainLooper());
    private String front;
    // also catches an app that was already open when training time started
    private final Runnable tick = new Runnable() {
        @Override public void run() { check(); handler.postDelayed(this, 30000); }
    };

    @Override protected void onServiceConnected() { handler.removeCallbacks(tick); handler.post(tick); }

    @Override public void onAccessibilityEvent(AccessibilityEvent e) {
        if (e.getPackageName() == null) return;
        front = e.getPackageName().toString();
        check();
    }

    private void check() {
        if (!Store.blocks(this, front)) return;
        front = null;
        performGlobalAction(GLOBAL_ACTION_HOME);
        startActivity(new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK).putExtra("blocked", true));
    }

    @Override public void onInterrupt() {}

    @Override public void onDestroy() { handler.removeCallbacks(tick); super.onDestroy(); }
}
