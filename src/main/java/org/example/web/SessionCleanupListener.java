package org.example.web;

import org.example.service.ActiveSessionStore;
import org.example.service.AuthService;

import javax.servlet.annotation.WebListener;
import javax.servlet.http.HttpSessionEvent;
import javax.servlet.http.HttpSessionListener;

@WebListener
public class SessionCleanupListener implements HttpSessionListener {
    @Override
    public void sessionDestroyed(HttpSessionEvent se) {
        Object login = se.getSession().getAttribute(AuthService.SESSION_LOGIN);
        if (login instanceof String) {
            ActiveSessionStore.unregister((String) login, se.getSession().getId());
        }
    }
}
