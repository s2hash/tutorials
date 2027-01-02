# Same API: Node.js → Go → Rust

A small CPU-heavy HTTP API (`/health`, `/vowel`, `/vowel-async`) that counts vowels in a 100 MB text file, load-tested with k6 (20 VUs, 10 s).

- Part 1 (blocking the Node.js event loop): https://youtu.be/lbTaQH2TT-0
- Part 2 (Node.js `worker_threads` and fixed pool):

## Run it yourself

1. Make the 100 MB text file (once):
   ```bash
   yes "the quick brown fox jumps over the lazy dog" | head -c 100000000 > text100m.txt
   ```

2. Start the Node.js server.

   To cap it at 2 CPUs and 3 GB RAM on macOS with [Apple `container`](https://github.com/apple/container):
   ```bash
   container system start # only needed once after reboot

   container run --rm -it --init \
     --name node-api \
     --cpus 3 \
     --memory 4g \
     -p 3000:3000 \
     -v "$PWD":/app -w /app \
     node:24-slim \
     node node/server.js
   ```
   To auto-restart when `.js` files change, use `nodemon` (install once with `cd node && npm install -D nodemon`):
   ```bash
   container run --rm -it --init \
     --name node-api \
     --cpus 3 \
     --memory 4g \
     -p 3000:3000 \
     -v "$PWD":/app -w /app/node \
     node:24-slim \
     npx nodemon -L server.js
   ```
   *(`-L` enables polling so restarts trigger over macOS VirtioFS bind mounts. Because `nodemon` runs inside the container, `container stats node-api` stays connected across restarts and new files like `worker.js` are picked up automatically.)*

   Change `MODE=sync` to `async` (or later `worker-per-req` / `pool`) to test each version. On Linux, you can use Docker (`--cpus=2 --memory=3g --memory-swap=3g`) or `systemd-run` the same way.

   To watch the container's CPU and memory:
   ```bash
   container stats node-api
   ```

   Or run it directly on your machine (no limits, Node 20+):
   ```bash
   MODE=sync node node/server.js
   # or: MODE=async node node/server.js
   ```

3. In a second terminal, run k6 (writes `results/<route>.json` automatically):
   ```bash
   PORT=3000 URL_PATH=/vowel k6 run k6/k6config.js
   ```

4. In a third terminal, watch `/health`:
   ```bash
   while true; do curl -s -o /dev/null --max-time 2 -w '%{http_code} %{time_total}s\n' http://127.0.0.1:3000/health; sleep 0.5; done
   ```
