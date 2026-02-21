package org.example.service;

import org.example.persistence.UserEntity;
import org.example.persistence.UserRepository;

import javax.ejb.EJB;
import javax.ejb.Stateless;
import javax.servlet.http.HttpSession;

@Stateless
public class AuthService {
    public static final String SESSION_USER_ID = "auth.user.id";
    public static final String SESSION_LOGIN = "auth.user.login";

    @EJB
    private UserRepository userRepository;

    @EJB
    private PasswordHashService passwordHashService;

    public UserEntity register(String login, String password) {
        validateAuthInputs(login, password);

        UserEntity existing = userRepository.findByLogin(login);
        if (existing != null) {
            throw new IllegalArgumentException("Пользователь с таким логином уже существует.");
        }

        String hash = passwordHashService.hashPassword(password);

        UserEntity user = new UserEntity();
        user.setLogin(login);
        user.setPasswordHash(hash);
        return userRepository.save(user);
    }

    public UserEntity login(String login, String password, HttpSession session) {
        validateAuthInputs(login, password);

        UserEntity user = userRepository.findByLogin(login);
        if (user == null) {
            throw new SecurityException("Неверный логин или пароль.");
        }

        String expectedHash = passwordHashService.hashPassword(password);
        if (!expectedHash.equals(user.getPasswordHash())) {
            throw new SecurityException("Неверный логин или пароль.");
        }

        bindSession(user, session);
        return user;
    }

    public void bindSession(UserEntity user, HttpSession session) {
        String currentSessionId = session.getId();
        String login = user.getLogin();
        String activeSessionId = ActiveSessionStore.getSessionId(login);
        if (activeSessionId != null && !activeSessionId.equals(currentSessionId)) {
            throw new IllegalStateException("Этот пользователь уже вошел в систему в другом браузере.");
        }

        session.setAttribute(SESSION_USER_ID, user.getId());
        session.setAttribute(SESSION_LOGIN, user.getLogin());
        ActiveSessionStore.register(user.getLogin(), currentSessionId);
    }

    public UserEntity getCurrentUser(HttpSession session) {
        Object userId = session.getAttribute(SESSION_USER_ID);
        if (!(userId instanceof Long)) {
            return null;
        }
        return userRepository.findById((Long) userId);
    }

    public void logout(HttpSession session) {
        Object login = session.getAttribute(SESSION_LOGIN);
        if (login instanceof String) {
            ActiveSessionStore.unregister((String) login, session.getId());
        }
        session.invalidate();
    }

    private static void validateAuthInputs(String login, String password) {
        if (login == null || login.isBlank()) {
            throw new IllegalArgumentException("Логин не может быть пустым.");
        }
        if (password == null || password.isBlank()) {
            throw new IllegalArgumentException("Пароль не может быть пустым.");
        }
    }
}
