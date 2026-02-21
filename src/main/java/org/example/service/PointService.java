package org.example.service;

import org.example.config.AppConfig;
import org.example.persistence.PointResultEntity;
import org.example.persistence.PointResultRepository;
import org.example.persistence.UserEntity;
import org.example.rest.dto.PointResponse;
import org.example.rest.dto.PointSubmitRequest;

import javax.ejb.EJB;
import javax.ejb.Stateless;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

@Stateless
public class PointService {
    private static final DateTimeFormatter TS_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");
    private static final BigDecimal TWO = BigDecimal.valueOf(2);

    @EJB
    private PointResultRepository repository;

    public List<PointResponse> getPoints(UserEntity user) {
        List<PointResultEntity> rows = repository.findAllDescByUserId(user.getId());
        List<PointResponse> out = new ArrayList<>(rows.size());
        for (PointResultEntity row : rows) {
            out.add(toResponse(row));
        }
        return out;
    }

    public PointResponse submitFormPoint(UserEntity user, PointSubmitRequest request) {
        if (request == null) {
            throw new IllegalArgumentException("Пустой запрос.");
        }

        long started = System.nanoTime();

        BigDecimal x = parseDecimal(request.x, "X");
        BigDecimal y = parseDecimal(request.y, "Y");
        BigDecimal r = parseDecimal(request.r, "R");

        validateVariantValues(x, y, r);

        boolean hit = checkHit(x, y, r);
        return saveResult(user, x, y, r, hit, started);
    }

    public PointResponse submitCanvasPoint(UserEntity user, PointSubmitRequest request) {
        if (request == null) {
            throw new IllegalArgumentException("Пустой запрос.");
        }

        long started = System.nanoTime();

        BigDecimal x = parseDecimal(request.x, "X");
        BigDecimal y = parseDecimal(request.y, "Y");
        BigDecimal r = parseDecimal(request.r, "R");

        validateCanvasValues(r);

        boolean hit = checkHit(x, y, r);
        return saveResult(user, x, y, r, hit, started);
    }

    private PointResponse saveResult(UserEntity user, BigDecimal x, BigDecimal y, BigDecimal r, boolean hit, long started) {
        PointResultEntity entity = new PointResultEntity();
        entity.setUser(user);
        entity.setXValue(x);
        entity.setYValue(y);
        entity.setRValue(r);
        entity.setHit(hit);
        entity.setCreatedAt(LocalDateTime.now());
        entity.setElapsedNanos(System.nanoTime() - started);
        repository.save(entity);

        return toResponse(entity);
    }

    private static BigDecimal parseDecimal(String raw, String field) {
        if (raw == null || raw.trim().isEmpty()) {
            throw new IllegalArgumentException(field + " не может быть пустым.");
        }
        String normalized = raw.trim().replace(',', '.');
        try {
            return new BigDecimal(normalized);
        } catch (NumberFormatException e) {
            throw new IllegalArgumentException(field + " должен быть числом.");
        }
    }

    private static boolean containsAllowedXR(BigDecimal value) {
        for (BigDecimal allowed : AppConfig.ALLOWED_XR_VALUES) {
            if (allowed.compareTo(value) == 0) {
                return true;
            }
        }
        return false;
    }

    private static void validateVariantValues(BigDecimal x, BigDecimal y, BigDecimal r) {
        if (!containsAllowedXR(r)) {
            throw new IllegalArgumentException("R должен быть одним из: " + String.join(", ", AppConfig.ALLOWED_XR_STRINGS) + ".");
        }
        if (!containsAllowedXR(x)) {
            throw new IllegalArgumentException("X должен быть одним из: " + String.join(", ", AppConfig.ALLOWED_XR_STRINGS) + ".");
        }
        if (y.compareTo(AppConfig.Y_MIN) < 0 || y.compareTo(AppConfig.Y_MAX) > 0) {
            throw new IllegalArgumentException("Y должен быть в диапазоне [" + AppConfig.Y_MIN.toPlainString()
                    + "; " + AppConfig.Y_MAX.toPlainString() + "].");
        }
    }

    private static void validateCanvasValues(BigDecimal r) {
        if (!containsAllowedXR(r)) {
            throw new IllegalArgumentException("R должен быть одним из: " + String.join(", ", AppConfig.ALLOWED_XR_STRINGS) + ".");
        }
    }

    private static boolean checkHit(BigDecimal x, BigDecimal y, BigDecimal r) {
        if (r.compareTo(BigDecimal.ZERO) == 0) {
            return x.compareTo(BigDecimal.ZERO) == 0 && y.compareTo(BigDecimal.ZERO) == 0;
        }

        BigDecimal absR = r.abs();
        BigDecimal halfR = absR.divide(TWO);
        BigDecimal sign = r.signum() < 0 ? BigDecimal.valueOf(-1) : BigDecimal.ONE;

        BigDecimal tx = x.multiply(sign);
        BigDecimal ty = y.multiply(sign);

        boolean inRect = tx.compareTo(BigDecimal.ZERO) >= 0
                && tx.compareTo(halfR) <= 0
                && ty.compareTo(BigDecimal.ZERO) >= 0
                && ty.compareTo(absR) <= 0;
        if (inRect) {
            return true;
        }

        boolean inTriangle = tx.compareTo(absR.negate()) >= 0
                && tx.compareTo(BigDecimal.ZERO) <= 0
                && ty.compareTo(BigDecimal.ZERO) >= 0
                && ty.compareTo(halfR) <= 0
                && ty.multiply(TWO).subtract(tx).compareTo(absR) <= 0;
        if (inTriangle) {
            return true;
        }

        if (tx.compareTo(BigDecimal.ZERO) >= 0 && ty.compareTo(BigDecimal.ZERO) <= 0) {
            BigDecimal left = tx.multiply(tx).add(ty.multiply(ty));
            BigDecimal right = halfR.multiply(halfR);
            return left.compareTo(right) <= 0;
        }
        return false;
    }

    private static PointResponse toResponse(PointResultEntity entity) {
        PointResponse out = new PointResponse();
        out.x = toPlain(entity.getXValue());
        out.y = toPlain(entity.getYValue());
        out.r = toPlain(entity.getRValue());
        out.hit = entity.isHit();
        out.createdAt = entity.getCreatedAt().format(TS_FORMATTER);
        BigDecimal millis = BigDecimal.valueOf(entity.getElapsedNanos())
                .divide(BigDecimal.valueOf(1_000_000), 6, java.math.RoundingMode.HALF_UP)
                .stripTrailingZeros();
        out.elapsedMs = millis.toPlainString();
        return out;
    }

    private static String toPlain(BigDecimal value) {
        return value.stripTrailingZeros().toPlainString();
    }
}
