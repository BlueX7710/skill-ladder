package io.github.bluex7710.skillladder;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.net.Uri;
import android.os.Bundle;
import android.provider.Settings;
import android.widget.Button;
import android.widget.CheckBox;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import java.util.List;
import java.util.Set;

/** Tick the apps to block, then switch the blocker on in Android's accessibility settings. */
public class PickerActivity extends Activity {
    private TextView status;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        int pad = (int) (16 * getResources().getDisplayMetrics().density);
        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setPadding(pad, pad, pad, pad);

        status = new TextView(this);
        status.setTextSize(16);
        box.addView(status);
        Button on = new Button(this);
        on.setText("Turn the blocker on or off");
        on.setOnClickListener(v -> new AlertDialog.Builder(this).setTitle("Turn on the blocker")
            .setMessage("Skill Ladder uses Android's accessibility access to see which app you open, so it can close the ones you ticked. It can't read your screen, and nothing leaves your phone.\n\nIn the next screen, open Skill Ladder and switch it on. If the switch is greyed out, go to this app's info page, tap the three dots, choose Allow restricted settings, then try again.")
            .setPositiveButton("Open settings", (d, w) -> startActivity(new Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS)))
            .setNeutralButton("App info", (d, w) -> startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName()))))
            .setNegativeButton("Cancel", null).show());
        box.addView(on);

        Set<String> chosen = Store.chosen(this), never = Store.never(this);
        PackageManager pm = getPackageManager();
        List<ResolveInfo> apps = pm.queryIntentActivities(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER), 0);
        apps.sort((x, y) -> x.loadLabel(pm).toString().compareToIgnoreCase(y.loadLabel(pm).toString()));
        for (ResolveInfo i : apps) {
            String pkg = i.activityInfo.packageName;
            if (!never.add(pkg)) continue; // skips protected apps and a second icon of the same app
            CheckBox c = new CheckBox(this);
            c.setText(i.loadLabel(pm));
            c.setTextSize(17);
            c.setMinHeight(pad * 3);
            c.setChecked(chosen.contains(pkg));
            c.setOnCheckedChangeListener((v, checked) -> {
                if (checked) chosen.add(pkg); else chosen.remove(pkg);
                Store.prefs(this).edit().putStringSet("apps", new java.util.HashSet<>(chosen)).apply();
            });
            box.addView(c);
        }
        ScrollView s = new ScrollView(this);
        s.addView(box);
        setContentView(s);
    }

    @Override protected void onResume() {
        super.onResume();
        String on = Settings.Secure.getString(getContentResolver(), Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES);
        boolean active = on != null && on.contains(getPackageName() + "/");
        status.setText((active ? "The blocker is on." : "The blocker is off, so nothing is blocked yet.")
            + " Ticked apps close on training days, from your training time until you log one set or use a pass.");
    }
}
