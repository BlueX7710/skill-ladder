package io.github.bluex7710.skillladder;

import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ResolveInfo;
import android.telecom.TelecomManager;
import java.util.Calendar;
import java.util.Collections;
import java.util.HashSet;
import java.util.Set;
import org.json.JSONArray;
import org.json.JSONObject;

/** The schedule the page hands over, and the apps chosen to block. */
final class Store {
    private Store() {}

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("blocker", Context.MODE_PRIVATE); }

    static Set<String> chosen(Context c) { return new HashSet<>(prefs(c).getStringSet("apps", Collections.emptySet())); }

    static Rules rules(Context c) {
        Rules r = new Rules();
        try {
            JSONObject o = new JSONObject(prefs(c).getString("plan", "{}"));
            JSONArray d = o.getJSONArray("days");
            for (int i = 0; i < d.length(); i++) r.days[d.getInt(i)] = true;
            r.at = o.getInt("at");
            r.offFrom = o.getInt("offFrom");
            r.offTo = o.getInt("offTo");
            r.outUntil = Math.max(o.optLong("outUntil"), prefs(c).getLong("pause", 0));
            r.clearedDay = o.optInt("clearedDay");
            r.lock = o.getBoolean("lock");
        } catch (Exception e) {
            r.lock = false;
        }
        return r;
    }

    /** Phone, Settings, the home screen and this app can never be blocked. */
    static Set<String> never(Context c) {
        Set<String> s = new HashSet<>();
        s.add(c.getPackageName());
        s.add("android");
        s.add("com.android.systemui");
        s.add("com.android.settings");
        s.add("com.android.phone");
        s.add("com.android.emergency");
        TelecomManager t = (TelecomManager) c.getSystemService(Context.TELECOM_SERVICE);
        if (t != null && t.getDefaultDialerPackage() != null) s.add(t.getDefaultDialerPackage());
        for (ResolveInfo i : c.getPackageManager().queryIntentActivities(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME), 0))
            s.add(i.activityInfo.packageName);
        return s;
    }

    static boolean blocks(Context c, String pkg) {
        return pkg != null && chosen(c).contains(pkg) && rules(c).blocked(Calendar.getInstance()) && !never(c).contains(pkg);
    }
}
