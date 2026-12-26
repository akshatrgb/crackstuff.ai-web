# crackstuff login (Keycloak)

Keycloak 26.8.4 with a custom login theme, running as a container on Vercel with Neon Postgres.

## Deploy
Push to `main`. The Vercel project `crackstuff-auth` has this folder as its Root Directory.

## Vercel settings
| Variable | Purpose |
|---|---|
| `DATABASE_URL_UNPOOLED` | Added by the Neon integration |
| `KC_HOSTNAME` | Public URL of the login |
| `PORT` | `8080` |
| `KC_BOOTSTRAP_ADMIN_USERNAME`, `KC_BOOTSTRAP_ADMIN_PASSWORD` | First admin, used on an empty database only |

## New database
The realm in `realm/` is imported automatically. Then run once:

    KC_URL=https://your-login-url KC_ADMIN_PASSWORD=... node realm/configure.mjs

## Run locally

    docker run --rm -p 8080:8080 -e KC_BOOTSTRAP_ADMIN_USERNAME=admin -e KC_BOOTSTRAP_ADMIN_PASSWORD=admin \
      -v "$PWD/themes/crackstuff:/opt/keycloak/themes/crackstuff" -v "$PWD/realm:/opt/keycloak/data/import" \
      quay.io/keycloak/keycloak:26.8.4 start-dev --import-realm

The sign-in-after-register add-on in `extension/` needs the full image: `docker build -f Dockerfile.vercel .`

## Know before changing
- Theme files are cached for 30 days: rename a CSS or JS file when you change it.
- `stateless` mode is a Keycloak preview feature. It is needed because Vercel runs several instances.
- Redeploy after changing realm settings in the admin console.
