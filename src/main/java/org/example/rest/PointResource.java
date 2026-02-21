package org.example.rest;

import org.example.persistence.UserEntity;
import org.example.rest.dto.ErrorResponse;
import org.example.rest.dto.PointResponse;
import org.example.rest.dto.PointSubmitRequest;
import org.example.service.AuthService;
import org.example.service.PointService;

import javax.ejb.EJB;
import javax.ejb.EJBException;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpSession;
import javax.ws.rs.Consumes;
import javax.ws.rs.GET;
import javax.ws.rs.POST;
import javax.ws.rs.Path;
import javax.ws.rs.Produces;
import javax.ws.rs.core.Context;
import javax.ws.rs.core.MediaType;
import javax.ws.rs.core.Response;
import java.util.List;

@Path("/points")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class PointResource {
    @EJB
    private AuthService authService;

    @EJB
    private PointService pointService;

    @Context
    private HttpServletRequest request;

    @GET
    public Response list() {
        UserEntity user = getAuthorizedUser();
        if (user == null) {
            return unauthorized();
        }
        List<PointResponse> points = pointService.getPoints(user);
        return Response.ok(points).build();
    }

    @POST
    @Path("/form")
    public Response submitForm(PointSubmitRequest body) {
        UserEntity user = getAuthorizedUser();
        if (user == null) {
            return unauthorized();
        }
        try {
            PointResponse saved = pointService.submitFormPoint(user, body);
            return Response.status(Response.Status.CREATED).entity(saved).build();
        } catch (RuntimeException e) {
            return mapPointError(e);
        }
    }

    @POST
    @Path("/canvas")
    public Response submitCanvas(PointSubmitRequest body) {
        UserEntity user = getAuthorizedUser();
        if (user == null) {
            return unauthorized();
        }
        try {
            PointResponse saved = pointService.submitCanvasPoint(user, body);
            return Response.status(Response.Status.CREATED).entity(saved).build();
        } catch (RuntimeException e) {
            return mapPointError(e);
        }
    }

    private UserEntity getAuthorizedUser() {
        HttpSession session = request.getSession(false);
        if (session == null) {
            return null;
        }
        return authService.getCurrentUser(session);
    }

    private static Response mapPointError(RuntimeException e) {
        Throwable root = e;
        while (root instanceof EJBException && root.getCause() != null && root.getCause() != root) {
            root = root.getCause();
        }
        if (root instanceof IllegalArgumentException) {
            return Response.status(Response.Status.BAD_REQUEST)
                    .entity(new ErrorResponse(root.getMessage()))
                    .build();
        }
        return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                .entity(new ErrorResponse("Внутренняя ошибка при обработке точки."))
                .build();
    }

    private static Response unauthorized() {
        return Response.status(Response.Status.UNAUTHORIZED)
                .entity(new ErrorResponse("Вы не авторизованы."))
                .build();
    }
}
