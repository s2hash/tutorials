import http from 'node:http';
import { readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

const PORT = Number(process.env.PORT || 3000);
const FILE = process.env.FILE || join(import.meta.dirname, '..', 'text100m.txt');

function countVowels(text) {
  let count = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === 'a' || ch === 'e' || ch === 'i' || ch === 'o' || ch === 'u') {
      count++;
    }
  }
  return count;
}

const server = http.createServer(async (req, res) => {
  try {
    let count;
    switch (req.url) {
      case "/health":
        res.writeHead(200, { 'Content-Type': 'text/plain' });
        res.end('ok\n');
        return;
      case '/vowel':
        count = countVowels(readFileSync(FILE, 'utf8'));
        break;
      case "/vowel-async":
        count = countVowels(await readFile(FILE, 'utf8'));
        break;
      default:
        res.writeHead(400, { 'Content-Type': 'text/plain' });
        res.end(`unknown MODE: ${MODE}\n`);
        return
    }
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end(`vowels: ${count}\n`);
  } catch (err) {
    res.writeHead(500, { 'Content-Type': 'text/plain' });
    res.end(`${err.message}\n`);
  }
  return;
});

server.listen(PORT, () => {
  console.log(`Server starting at port ${PORT}`);
});
