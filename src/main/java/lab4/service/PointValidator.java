package lab4.service;

import lab4.model.ParsedPoint;
import lab4.model.PointRequest;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.regex.Pattern;

@Component
public class PointValidator {
    private static final Pattern NUMBER = Pattern.compile("^[+-]?(\\d+(\\.\\d*)?|\\.\\d+)$");
    private static final int MAX_LENGTH = 20;

    private static final Range X = new Range("X", "-5", "5");
    private static final Range Y = new Range("Y", "-3", "5");
    private static final Range R = new Range("R", "2", "5");

    public ParsedPoint validate(PointRequest request) {
        BigDecimal x = parse(request.getX(), X);
        BigDecimal y = parse(request.getY(), Y);
        BigDecimal r = parse(request.getR(), R);
        return new ParsedPoint(x, y, r);
    }

    private BigDecimal parse(String raw, Range range) {
        if (raw == null || raw.isBlank()) {
            throw new InvalidPointException("Не задано значение " + range.name());
        }
        String s = raw.trim().replace(',', '.');
        if (s.length() > MAX_LENGTH) {
            throw new InvalidPointException("Слишком длинное значение " + range.name() + " (не больше " + MAX_LENGTH + " символов)");
        }
        if (!NUMBER.matcher(s).matches()) {
            throw new InvalidPointException(range.name() + " должен быть числом");
        }
        BigDecimal value = new BigDecimal(s);
        if (value.compareTo(range.min()) <= 0 || value.compareTo(range.max()) >= 0) {
            throw new InvalidPointException(range.name() + " должен быть в интервале (" + range.min().toPlainString() + "; " + range.max().toPlainString() + ")");
        }
        return value.stripTrailingZeros();
    }

    private record Range(String name, BigDecimal min, BigDecimal max) {
        Range(String name, String min, String max) {
            this(name, new BigDecimal(min), new BigDecimal(max));
        }
    }
}
