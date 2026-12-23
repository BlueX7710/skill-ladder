package io.github.bluex7710.skillladder;

import java.util.Calendar;

/** Decides whether apps are blocked right now. Mirrors lockDue() in source/skill-ladder.html; anything missing means not blocked. */
final class Rules {
    boolean lock;
    boolean[] days = new boolean[7]; // Monday first
    int at, offFrom, offTo;          // minutes after midnight
    long outUntil;                   // end of the photo pass, in ms
    int clearedDay;                  // yyyymmdd of the last day trained, skipped or passed

    static boolean inOff(int n, int a, int b) {
        return a != b && (a < b ? n >= a && n < b : n >= a || n < b);
    }

    boolean blocked(Calendar c) {
        int day = (c.get(Calendar.DAY_OF_WEEK) + 5) % 7;
        int n = c.get(Calendar.HOUR_OF_DAY) * 60 + c.get(Calendar.MINUTE);
        int date = c.get(Calendar.YEAR) * 10000 + (c.get(Calendar.MONTH) + 1) * 100 + c.get(Calendar.DAY_OF_MONTH);
        return lock && days[day] && clearedDay != date && n >= at && !inOff(n, offFrom, offTo) && c.getTimeInMillis() >= outUntil;
    }
}
