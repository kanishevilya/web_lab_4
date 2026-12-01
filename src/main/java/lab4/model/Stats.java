package lab4.model;

import java.time.ZonedDateTime;

public class Stats {
    private final int total;
    private final int hits;
    private final ZonedDateTime lastClear;

    public Stats(int total, int hits, ZonedDateTime lastClear) {
        this.total = total;
        this.hits = hits;
        this.lastClear = lastClear;
    }

    public int getTotal() { return total; }
    public int getHits() { return hits; }
    public int getMisses() { return total - hits; }

    public ZonedDateTime getLastClear() { return lastClear; }
}
