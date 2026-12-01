package lab4.service;

import org.springframework.stereotype.Service;

import java.math.BigDecimal;


@Service
public class AreaCheckService {
    private static final BigDecimal TWO = BigDecimal.valueOf(2);
    private static final BigDecimal FOUR = BigDecimal.valueOf(4);

    public boolean contains(BigDecimal x, BigDecimal y, BigDecimal r) {
        int sx = x.signum();
        int sy = y.signum();

        if (sx >= 0 && sy >= 0) {
            return x.compareTo(r) <= 0 && y.multiply(TWO).compareTo(r) <= 0;
        }
        if (sx <= 0 && sy >= 0) {
            return y.multiply(TWO).compareTo(x.multiply(TWO).add(r)) <= 0;
        }
        if (sx <= 0) {
            BigDecimal sumOfSquares = x.multiply(x).add(y.multiply(y));
            return sumOfSquares.multiply(FOUR).compareTo(r.multiply(r)) <= 0;
        }
        return false;
    }
}
