package ai.crackstuff;

import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.UriBuilder;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import org.keycloak.Config;
import org.keycloak.authentication.AuthenticationProcessor;
import org.keycloak.authentication.RequiredActionContext;
import org.keycloak.authentication.RequiredActionFactory;
import org.keycloak.authentication.RequiredActionProvider;
import org.keycloak.models.KeycloakSession;
import org.keycloak.models.KeycloakSessionFactory;
import org.keycloak.sessions.AuthenticationSessionModel;

/**
 * Keycloak signs a new user in straight after registration. This sends them to the sign-in page instead,
 * by replaying the app's original authorization request before any login cookie is issued.
 */
public class SignInAfterRegister implements RequiredActionProvider, RequiredActionFactory {
    static final String ID = "crackstuff-sign-in-after-register";

    @Override
    public void evaluateTriggers(RequiredActionContext context) {
        AuthenticationSessionModel session = context.getAuthenticationSession();
        if ("registration".equals(session.getAuthNote(AuthenticationProcessor.CURRENT_FLOW_PATH))) {
            session.addRequiredAction(ID);
        }
    }

    @Override
    public void requiredActionChallenge(RequiredActionContext context) {
        AuthenticationSessionModel session = context.getAuthenticationSession();
        UriBuilder url = context.getUriInfo().getBaseUriBuilder()
                .path("realms").path(context.getRealm().getName()).path("protocol/openid-connect/auth");
        add(url, "client_id", session.getClient().getClientId());
        add(url, "redirect_uri", session.getRedirectUri());
        for (String name : new String[] {"response_type", "response_mode", "scope", "state", "nonce",
                "code_challenge", "code_challenge_method"}) {
            add(url, name, session.getClientNote(name));
        }
        add(url, "login_hint", context.getUser().getUsername());
        add(url, "prompt", "login");
        add(url, "cs_registered", "1");
        context.challenge(Response.seeOther(url.build()).build());
    }

    // Encoded up front, so braces and ampersands inside a value are never read as URL syntax.
    private static void add(UriBuilder url, String name, String value) {
        if (value != null) {
            url.queryParam(name, URLEncoder.encode(value, StandardCharsets.UTF_8).replace("+", "%20"));
        }
    }

    @Override public void processAction(RequiredActionContext context) { requiredActionChallenge(context); }
    @Override public RequiredActionProvider create(KeycloakSession session) { return this; }
    @Override public String getId() { return ID; }
    @Override public String getDisplayText() { return "Sign in after registering"; }
    @Override public void init(Config.Scope config) { }
    @Override public void postInit(KeycloakSessionFactory factory) { }
    @Override public void close() { }
}
