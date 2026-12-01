package lab4.model;

import java.time.ZonedDateTime;


public class CheckResult {
    private final String x;
    private final String y;
    private final String r;
    private final boolean hit;
    private final ZonedDateTime time;
    private final long nanos;

    public CheckResult(String x, String y, String r, boolean hit, ZonedDateTime time, long nanos) {
        this.x = x;
        this.y = y;
        this.r = r;
        this.hit = hit;
        this.time = time;
        this.nanos = nanos;
    }

    public String getX() { return x; }
    public String getY() { return y; }
    public String getR() { return r; }
    public boolean isHit() { return hit; }
    public ZonedDateTime getTime() { return time; }
    public long getNanos() { return nanos; }
}
