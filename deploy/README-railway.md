# Nura backend on Railway

The backend runs on [Railway](https://railway.com) in the project **`nura-backend`**, in the
Amsterdam region (`europe-west4`), so the evidence stays in the EU.

**API:** https://api-production-ca6b4f9c.up.railway.app (docs at `/docs`)

| Service | What it is | Settings |
| --- | --- | --- |
| `api` | `backend/`, built with `backend/Dockerfile` | Deploys every push to `dev`. Root directory `/backend`, health check `/health`, port 8000 |
| `Postgres` | Railway PostgreSQL | Disk `postgres-volume` |
| `openbao` | Encryption keys (image `ghcr.io/openbao/openbao`) | Disk `openbao-data` at `/openbao/data`, start script below |
| `evidence` | Railway bucket for the encrypted files (S3, replaces MinIO) | — |

## Start scripts

- **`openbao-boot.sh`** is the `OPENBAO_BOOT` variable of the `openbao` service. It runs OpenBao
  with raft storage on the disk, sets it up on the first start (KV v2 mount `Domestic`, a service
  token with the id in `VAULT_TOKEN`) and unseals it on every start. The unseal key is stored on
  the same disk, which is fine for a school project and not for production.
  Start command: `/bin/sh -c 'printf "%s\n" "$OPENBAO_BOOT" > /tmp/boot.sh && exec /bin/sh /tmp/boot.sh'`
- **`nura_setup.py`** is the `NURA_SETUP` variable of the `api` service, run before every deploy
  (pre-deploy command `sh -c 'python -c "$NURA_SETUP"'`). It creates the tables from
  `deploy/postgres/schema.sql` when the database is empty, runs every `backend/migrations/*.sql`
  in name order, checks the bucket and adds the demo account.

When you change one of these files, paste it into the matching Railway variable too.

## Database changes

Add a new file to `backend/migrations/` (name it `YYYYMMDD_what_it_does.sql`) and write it so it
can run more than once (`IF NOT EXISTS`, `WHERE NOT EXISTS`). Every deploy runs all of them.
Also add the change to `deploy/postgres/schema.sql`, which new local installs use.

## Secrets

Passwords, tokens and keys live only in the Railway variables of each service. Never commit them.
The bucket credentials and the database URL are Railway references (`${{evidence.ACCESS_KEY_ID}}`,
`${{Postgres.PGPASSWORD}}`), so they follow a credential reset.
