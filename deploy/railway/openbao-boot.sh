# Nura OpenBao boot: raft storage on the volume, auto-init on first start,
# auto-unseal on every start, KV v2 mount "Domestic" and a service token with id $VAULT_TOKEN.
export BAO_ADDR=http://127.0.0.1:8200
DATA=/openbao/data
INIT="$DATA/.nura-init"
mkdir -p "$DATA"
cat > /tmp/config.hcl <<HCL
ui = false
api_addr = "http://127.0.0.1:8200"
cluster_addr = "http://127.0.0.1:8201"
storage "raft" {
  path = "/openbao/data"
  node_id = "nura"
}
listener "tcp" {
  address = "[::]:8200"
  tls_disable = true
}
HCL
bao server -config=/tmp/config.hcl &
PID=$!
while true; do
  kill -0 $PID 2>/dev/null || { echo "[nura] OpenBao server stopped"; exit 1; }
  bao status >/dev/null 2>&1; rc=$?
  [ "$rc" -ne 1 ] && break
  sleep 1
done
if [ ! -s "$INIT" ]; then
  echo "[nura] first start: initialising OpenBao"
  bao operator init -key-shares=1 -key-threshold=1 > "$INIT" || { echo "[nura] init failed"; kill $PID; exit 1; }
  chmod 600 "$INIT"
fi
KEY=$(awk '/Unseal Key 1:/{print $4}' "$INIT")
ROOT=$(awk '/Initial Root Token:/{print $4}' "$INIT")
bao operator unseal "$KEY" >/dev/null && echo "[nura] unsealed"
export BAO_TOKEN="$ROOT"
for i in $(seq 1 60); do bao secrets list >/dev/null 2>&1 && break; sleep 1; done
bao secrets list | grep -q '^Domestic/' || { bao secrets enable -path=Domestic kv-v2 && echo "[nura] Domestic mount created"; }
bao token lookup "$VAULT_TOKEN" >/dev/null 2>&1 || { bao token create -id="$VAULT_TOKEN" -policy=root -orphan >/dev/null && echo "[nura] service token created"; }
unset BAO_TOKEN
echo "[nura] OpenBao ready"
wait $PID
