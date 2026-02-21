export const APP_META = {
    studentName: "Красноштанова Юлия Николаевна",
    groupNumber: "P3216",
    variantNumber: "32169652"
};

export const XR_OPTIONS = ["-2", "-1.5", "-1", "-0.5", "0", "0.5", "1", "1.5", "2"];
export const XR_OPTION_SET = new Set(XR_OPTIONS);
export const Y_MIN = -3;
export const Y_MAX = 5;

export const FORM_SET = "form/set";
export const POINTS_SET = "points/set";
export const POINTS_ADD = "points/add";

export function normalizeDecimalString(raw) {
    return String(raw == null ? "" : raw)
        .trim()
        .replace(",", ".")
        .replace("\u2212", "-");
}

export function parseCanvasNumber(raw) {
    const value = parseFloat(normalizeDecimalString(raw));
    return isFinite(value) ? value : null;
}

export function inAllowedSet(raw) {
    const num = parseFloat(normalizeDecimalString(raw));
    return isFinite(num) && XR_OPTION_SET.has(String(num));
}

export function validateAuthInputs(rawLogin, rawPassword) {
    if (String(rawLogin == null ? "" : rawLogin).trim() === "") {
        return "Логин не может быть пустым.";
    }
    if (String(rawPassword == null ? "" : rawPassword).trim() === "") {
        return "Пароль не может быть пустым.";
    }
    return "";
}

export function getGraphRange(rawR) {
    const rValue = parseCanvasNumber(rawR);
    if (rValue === null) {
        return 5;
    }
    return Math.max(5, Math.abs(rValue));
}

export function parseApiError(payload, fallbackMessage) {
    if (payload && typeof payload.message === "string" && payload.message.trim() !== "") {
        return payload.message;
    }
    return fallbackMessage;
}

export async function requestJson(path, options) {
    const response = await fetch(path, {
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        ...options
    });
    let payload = null;
    try {
        payload = await response.json();
    } catch (e) {
    }
    return { response, payload };
}
