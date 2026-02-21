package org.example.rest;

import org.example.persistence.UserEntity;
import org.example.rest.dto.AuthRequest;
import org.example.rest.dto.ErrorResponse;
import org.example.service.AuthService;

import javax.ejb.EJB;
import javax.ejb.EJBException;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpSession;
import javax.ws.rs.Consumes;
import javax.ws.rs.POST;
import javax.ws.rs.Path;
import javax.ws.rs.Produces;
import javax.ws.rs.core.Context;
import javax.ws.rs.core.MediaType;
import javax.ws.rs.core.Response;

@Path("/auth")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class AuthResource {
    @EJB
    private AuthService authService;

    @Context
    private HttpServletRequest request;

    @POST
    @Path("/register")
    public Response register(AuthRequest body) {
        try {
            HttpSession session = request.getSession(true);
            String login = body == null ? null : body.login;
            String password = body == null ? null : body.password;
            UserEntity user = authService.register(login, password);
            authService.bindSession(user, session);
            return Response.status(Response.Status.CREATED).entity(new ErrorResponse("ok")).build();
        } catch (RuntimeException e) {
            return mapAuthError(e, "Не удалось зарегистрировать пользователя.");
        }
    }

    @POST
    @Path("/login")
    public Response login(AuthRequest body) {
        try {
            HttpSession session = request.getSession(true);
            String login = body == null ? null : body.login;
            String password = body == null ? null : body.password;
            authService.login(login, password, session);
            return Response.ok(new ErrorResponse("ok")).build();
        } catch (RuntimeException e) {
            return mapAuthError(e, "Не удалось выполнить вход.");
        }
    }

    @POST
    @Path("/logout")
    public Response logout() {
        HttpSession session = request.getSession(false);
        if (session != null) {
            authService.logout(session);
        }
        return Response.ok(new ErrorResponse("Сессия завершена.")).build();
    }

    private static Response mapAuthError(RuntimeException e, String fallbackMessage) {
        Throwable root = unwrapAuthException(e);
        if (root instanceof IllegalStateException) {
            String message = safeMessage(root, "Аккаунт уже открыт в другом браузере.");
            return Response.status(Response.Status.CONFLICT).entity(new ErrorResponse(message)).build();
        }
        if (root instanceof IllegalArgumentException) {
            String message = safeMessage(root, "Проверьте введённые данные.");
            return Response.status(Response.Status.BAD_REQUEST).entity(new ErrorResponse(message)).build();
        }
        if (root instanceof SecurityException) {
            String message = safeMessage(root, "Неверный логин или пароль.");
            return Response.status(Response.Status.UNAUTHORIZED).entity(new ErrorResponse(message)).build();
        }
        return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                .entity(new ErrorResponse(fallbackMessage))
                .build();
    }

    private static Throwable unwrapAuthException(Throwable error) {
        Throwable current = error;
        while (current instanceof EJBException && current.getCause() != null && current.getCause() != current) {
            current = current.getCause();
        }
        return current;
    }

    private static String safeMessage(Throwable error, String fallback) {
        String message = error.getMessage();
        return (message == null || message.isBlank()) ? fallback : message;
    }
}
