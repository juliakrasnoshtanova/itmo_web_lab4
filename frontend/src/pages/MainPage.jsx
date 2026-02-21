import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { AutoComplete } from 'primereact/autocomplete';
import { Slider } from 'primereact/slider';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import HeaderBlock from '../components/HeaderBlock';
import PlotCanvas from '../components/PlotCanvas';
import {
    APP_META, XR_OPTIONS, Y_MIN, Y_MAX,
    FORM_SET, POINTS_SET, POINTS_ADD,
    normalizeDecimalString, parseCanvasNumber, inAllowedSet,
    requestJson, parseApiError
} from '../utils';

export default function MainPage() {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const form = useSelector((state) => state.pointForm);
    const points = useSelector((state) => state.points.items);

    const [xSuggestions, setXSuggestions] = useState(() => XR_OPTIONS.slice());
    const [rSuggestions, setRSuggestions] = useState(() => XR_OPTIONS.slice());
    const [errorMessage, setErrorMessage] = useState("");
    const [busy, setBusy] = useState(false);

    const redirectToStart = (message) => {
        navigate("/", { replace: true, state: { reason: message } });
    };

    const loadPoints = async () => {
        const { response, payload } = await requestJson("api/points");
        if (response.status === 401) {
            redirectToStart("Сессия завершена. Выполните вход снова.");
            return;
        }
        if (!response.ok) {
            setErrorMessage(parseApiError(payload, "Не удалось загрузить таблицу результатов."));
            return;
        }
        dispatch({ type: POINTS_SET, payload: payload || [] });
    };

    useEffect(() => {
        loadPoints();
    }, []);

    const completeSuggestions = (event, setter) => {
        const query = normalizeDecimalString(event.query);
        if (!query) {
            setter(XR_OPTIONS.slice());
            return;
        }
        setter(XR_OPTIONS.filter((item) => item.startsWith(query)));
    };

    const validateForm = () => {
        if (!inAllowedSet(form.x)) {
            return "X должен быть одним из значений: " + XR_OPTIONS.join(", ") + ".";
        }
        const yNum = parseCanvasNumber(form.y);
        if (yNum === null) {
            return "Y должен быть числом.";
        }
        if (yNum < Y_MIN || yNum > Y_MAX) {
            return "Y должен быть в диапазоне [-3; 5].";
        }
        if (!inAllowedSet(form.r)) {
            return "R должен быть одним из значений: " + XR_OPTIONS.join(", ") + ".";
        }
        return "";
    };

    const submitPoint = async (payload, mode) => {
        const endpoint = mode === "canvas" ? "api/points/canvas" : "api/points/form";
        setBusy(true);
        try {
            const { response, payload: responsePayload } = await requestJson(endpoint, {
                method: "POST",
                body: JSON.stringify(payload)
            });
            if (response.status === 401) {
                redirectToStart("Сессия завершена. Выполните вход снова.");
                return null;
            }
            if (!response.ok) {
                setErrorMessage(parseApiError(responsePayload, "Не удалось отправить точку."));
                return null;
            }
            dispatch({ type: POINTS_ADD, payload: responsePayload });
            return responsePayload;
        } finally {
            setBusy(false);
        }
    };

    const submitForm = async (event) => {
        event.preventDefault();
        setErrorMessage("");
        const validationMessage = validateForm();
        if (validationMessage) {
            setErrorMessage(validationMessage);
            return;
        }
        const payload = {
            x: normalizeDecimalString(form.x),
            y: normalizeDecimalString(form.y),
            r: normalizeDecimalString(form.r)
        };
        const row = await submitPoint(payload, "form");
        if (row) {
            dispatch({
                type: FORM_SET,
                payload: { x: row.x, y: row.y, r: row.r }
            });
        }
    };

    const submitFromCanvas = async (x, y) => {
        setErrorMessage("");
        if (!inAllowedSet(form.r)) {
            setErrorMessage("Для клика по графику сначала выберите корректное значение R.");
            return;
        }
        const payload = {
            x: String(x),
            y: String(y),
            r: normalizeDecimalString(form.r)
        };
        const row = await submitPoint(payload, "canvas");
        if (row) {
            dispatch({
                type: FORM_SET,
                payload: { x: row.x, y: row.y }
            });
        }
    };

    const logout = async () => {
        await requestJson("api/auth/logout", { method: "POST" });
        redirectToStart("Вы вышли из аккаунта.");
    };

    return (
        <div className="page-wrapper">
            <HeaderBlock meta={APP_META}/>

            <main>
                <div className="top-row">
                    <div className="form-column">
                        <form onSubmit={submitForm}>
                            <fieldset>
                                <legend>Введите X (AutoComplete):</legend>
                                <AutoComplete
                                    value={form.x}
                                    suggestions={xSuggestions}
                                    completeMethod={(e) => completeSuggestions(e, setXSuggestions)}
                                    onChange={(e) => dispatch({ type: FORM_SET, payload: { x: e.value } })}
                                    dropdown
                                    forceSelection={false}
                                    dropdownAriaLabel="Показать варианты"
                                    emptyMessage="Совпадений не найдено"
                                    inputClassName="text-input"
                                />
                            </fieldset>

                            <h3 className="y-label">Выберите Y (ползунок):</h3>
                            <div className="y-block">
                                <InputText
                                    value={String(form.y)}
                                    onChange={(e) => dispatch({ type: FORM_SET, payload: { y: e.target.value } })}
                                    inputMode="decimal"
                                    spellCheck={false}
                                    className="text-input y-display"
                                />
                                <Slider
                                    value={parseCanvasNumber(form.y) ?? 0}
                                    onChange={(e) => {
                                        dispatch({ type: FORM_SET, payload: { y: String(Math.round(e.value * 100) / 100) } });
                                    }}
                                    min={Y_MIN}
                                    max={Y_MAX}
                                    step={0.01}
                                />
                            </div>

                            <fieldset>
                                <legend>Выберите R (AutoComplete):</legend>
                                <AutoComplete
                                    value={form.r}
                                    suggestions={rSuggestions}
                                    completeMethod={(e) => completeSuggestions(e, setRSuggestions)}
                                    onChange={(e) => dispatch({ type: FORM_SET, payload: { r: e.value } })}
                                    dropdown
                                    forceSelection={false}
                                    dropdownAriaLabel="Показать варианты"
                                    emptyMessage="Совпадений не найдено"
                                    inputClassName="text-input"
                                />
                            </fieldset>

                            <Button
                                type="submit"
                                label={busy ? "Отправка..." : "Отправить"}
                                className="submit-btn"
                                disabled={busy}
                            />
                        </form>

                        {errorMessage ? <p className="messages error">{errorMessage}</p> : null}

                        <div className="back-link-wrap">
                            <a
                                href="#/"
                                className="back-link"
                                onClick={(event) => {
                                    event.preventDefault();
                                    logout();
                                }}
                            >
                                Выйти
                            </a>
                        </div>
                    </div>

                    <PlotCanvas rValue={form.r} points={points} onSelectPoint={submitFromCanvas}/>
                </div>

                <section>
                    <h2>История проверок</h2>
                    <DataTable value={points} stripedRows tableStyle={{ minWidth: "100%" }}>
                        <Column header="№" body={(_, options) => options.rowIndex + 1}/>
                        <Column field="createdAt" header="Время"/>
                        <Column field="x" header="X"/>
                        <Column field="y" header="Y"/>
                        <Column field="r" header="R"/>
                        <Column
                            header="Попадание"
                            body={(row) => (
                                <span className={row.hit ? "hit-yes" : "hit-no"}>
                                    {row.hit ? "✓" : "✗"}
                                </span>
                            )}
                        />
                        <Column field="elapsedMs" header="Время, мс"/>
                    </DataTable>
                </section>
            </main>
        </div>
    );
}
