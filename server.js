/* eslint-disable @typescript-eslint/no-require-imports */
// Ulazna tačka za cPanel "Setup Node.js App" (Passenger) i za pokretanje produkcijske verzije bez `next start`.
// Pre pokretanja mora da postoji build (`npm run build`).
const http = require("http");
const next = require("next");

const port = parseInt(process.env.PORT, 10) || 3000;
const app = next({ dev: false, dir: __dirname });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  http
    .createServer((req, res) => handle(req, res))
    .listen(port, () => {
      console.log(`YU-GOD sajt je pokrenut na portu ${port}`);
    });
});
