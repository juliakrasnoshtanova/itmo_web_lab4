import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { InputText } from 'primereact/inputtext';
import { Password } from 'primereact/password';
import { Button } from 'primereact/button';
import HeaderBlock from '../components/HeaderBlock';
import { APP_META, validateAuthInputs, requestJson, parseApiError } from '../utils';

export default function StartPage() {
    const navigate = useNavigate();
    const location = useLocation();
    const [login, setLogin] = useState("");
    const [password, setPassword] = useState("");
    const [clockValue, setClockValue] = useState("");
    const [errorMessage, setErrorMessage] = useState("");

    useEffect(() => {
        const reason = location.state?.reason;
        if (reason) {
            setErrorMessage(reason);
            return;
        }
        fetch("api/points", { credentials: "include" }).then((res) => {
            if (res.ok) {
                navigate("/main", { replace: true });
            }
        });
    }, []);

    useEffect(() => {
        const renderClock = () => {
            setClockValue(new Date().toLocaleString("ru-RU", {
                year: "numeric",
                month: "2-digit",
                day: "2-digit",
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit"
            }));
        };
        renderClock();
        const timer = setInterval(renderClock, 8000);
        return () => clearInterval(timer);
    }, []);

    const submitLogin = async (event) => {
        event.preventDefault();
        setErrorMessage("");
        const validationMessage = validateAuthInputs(login, password);
        if (validationMessage) {
            setErrorMessage(validationMessage);
            return;
        }
        const { response, payload } = await requestJson("api/auth/login", {
            method: "POST",
            body: JSON.stringify({ login, password })
        });
        if (response.ok) {
            navigate("/main", { replace: true });
            return;
        }
        setErrorMessage(parseApiError(payload, "Не удалось выполнить вход."));
    };

    const submitRegister = async () => {
        setErrorMessage("");
        const validationMessage = validateAuthInputs(login, password);
        if (validationMessage) {
            setErrorMessage(validationMessage);
            return;
        }
        const { response, payload } = await requestJson("api/auth/register", {
            method: "POST",
            body: JSON.stringify({ login, password })
        });
        if (response.status === 201) {
            navigate("/main", { replace: true });
            return;
        }
        setErrorMessage(parseApiError(payload, "Не удалось зарегистрироваться."));
    };

    return (
        <div className="page-wrapper">
            <HeaderBlock meta={APP_META}/>
            <main className="start-main">
                <section>
                    <div className="start-card">
                        <p className="clock-title">Текущие дата и время</p>
                        <p className="clock-value">{clockValue}</p>
                        <div className="clock-hint">Обновление каждые 8 секунд</div>
                    </div>
                </section>

                <section className="auth-grid">
                    <div className="start-card auth-card">
                        <h2>Вход и регистрация</h2>
                        <form onSubmit={submitLogin} className="auth-form">
                            <label htmlFor="loginInput">Логин</label>
                            <InputText
                                id="loginInput"
                                value={login}
                                onChange={(e) => setLogin(e.target.value)}
                                autoComplete="username"
                                spellCheck={false}
                            />
                            <label htmlFor="passwordInput">Пароль</label>
                            <Password
                                inputId="passwordInput"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                feedback={false}
                                toggleMask
                                autoComplete="current-password"
                            />
                            <div className="auth-actions">
                                <Button type="submit" label="Войти" className="submit-btn"/>
                                <Button
                                    type="button"
                                    label="Зарегистрироваться"
                                    className="submit-btn p-button-secondary"
                                    onClick={submitRegister}
                                />
                            </div>
                        </form>
                    </div>
                </section>

                <section className="messages-wrap">
                    {errorMessage ? <p className="messages error">{errorMessage}</p> : null}
                </section>
            </main>
        </div>
    );
}
