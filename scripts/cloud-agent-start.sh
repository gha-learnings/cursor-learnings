#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

PORT="${PORT:-3000}"
PID_FILE="/tmp/cursor-learnings.pid"
LOG_FILE="/tmp/cursor-learnings.log"

if [[ -f "$PID_FILE" ]] && kill -0 "$(cat "$PID_FILE")" 2>/dev/null; then
  echo "Server already running (pid $(cat "$PID_FILE"))"
else
  rm -f "$PID_FILE"
  PORT="$PORT" nohup npm start >"$LOG_FILE" 2>&1 &
  echo $! >"$PID_FILE"
  echo "Started server (pid $(cat "$PID_FILE"))"
fi

for _ in $(seq 1 30); do
  if curl -fsS "http://127.0.0.1:${PORT}/health" >/dev/null 2>&1; then
    echo "Server ready on port ${PORT}"
    exit 0
  fi
  sleep 1
done

echo "Server failed to become ready within 30 seconds" >&2
tail -n 50 "$LOG_FILE" >&2 || true
exit 1
