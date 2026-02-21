package org.example.config;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

public final class AppConfig {
    public static final String STUDENT_NAME = "Красноштанова Юлия Николаевна";
    public static final String GROUP_NUMBER = "P3216";
    public static final String VARIANT_NUMBER = "32169652";

    public static final BigDecimal Y_MIN = BigDecimal.valueOf(-3);
    public static final BigDecimal Y_MAX = BigDecimal.valueOf(5);

    public static final List<String> ALLOWED_XR_STRINGS;
    public static final List<BigDecimal> ALLOWED_XR_VALUES;

    static {
        List<String> raw = new ArrayList<>();
        raw.add("-2");
        raw.add("-1.5");
        raw.add("-1");
        raw.add("-0.5");
        raw.add("0");
        raw.add("0.5");
        raw.add("1");
        raw.add("1.5");
        raw.add("2");
        ALLOWED_XR_STRINGS = Collections.unmodifiableList(raw);

        List<BigDecimal> parsed = new ArrayList<>(raw.size());
        for (String value : raw) {
            parsed.add(new BigDecimal(value));
        }
        ALLOWED_XR_VALUES = Collections.unmodifiableList(parsed);
    }

    private AppConfig() {
    }
}
