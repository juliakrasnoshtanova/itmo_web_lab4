package org.example.service;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

public final class ActiveSessionStore {
    private static final Map<String, String> LOGIN_TO_SESSION = new ConcurrentHashMap<>();

    private ActiveSessionStore() {
    }

    public static String getSessionId(String login) {
        return LOGIN_TO_SESSION.get(login);
    }

    public static void register(String login, String sessionId) {
        LOGIN_TO_SESSION.put(login, sessionId);
    }

    public static void unregister(String login, String sessionId) {
        LOGIN_TO_SESSION.remove(login, sessionId);
    }
}
