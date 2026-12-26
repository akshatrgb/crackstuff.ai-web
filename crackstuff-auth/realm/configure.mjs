// Applies the settings the realm import cannot: run once per new database, safe to repeat.
// KC_URL=https://... KC_ADMIN_PASSWORD=... node realm/configure.mjs
const B = process.env.KC_URL, password = process.env.KC_ADMIN_PASSWORD;
const token = await (await fetch(B + "/realms/master/protocol/openid-connect/token", { method: "POST",
  body: new URLSearchParams({ client_id: "admin-cli", grant_type: "password", username: "admin", password }) })).json();
const headers = { authorization: "Bearer " + token.access_token, "content-type": "application/json" };
const R = B + "/admin/realms/crackstuff";
async function call(label, method, path, body) {
  const res = await fetch(R + path, { method, headers, body: body && JSON.stringify(body) });
  console.log(label, res.status);
  return res;
}
await call("realm", "PUT", "", { registrationAllowed: true, rememberMe: false, loginWithEmailAllowed: false, resetPasswordAllowed: false });

const actions = await (await fetch(R + "/authentication/required-actions", { headers })).json();
if (!actions.some((a) => a.providerId === "crackstuff-sign-in-after-register")) {
  await call("add-on", "POST", "/authentication/register-required-action",
    { providerId: "crackstuff-sign-in-after-register", name: "Sign in after registering" });
}

// Sign-up asks for username, email and password only.
const profile = await (await fetch(R + "/users/profile", { headers })).json();
profile.attributes = profile.attributes.filter((a) => a.name !== "firstName" && a.name !== "lastName");
await call("profile", "PUT", "/users/profile", profile);
