/**
 * BAS-04: the inbox of the tracker's local PocketBase (yarn tracker:pb:mail). It takes the emails
 * of the instance and prints who each one is for, its subject and its links. It listens only on
 * this machine and delivers nothing.
 */
import net from 'node:net';
import { MAIL_PORT } from './instance.js';

/** What the server answers to each command; any other one gets a plain 250. */
const ANSWERS = { DATA: '354 go on', QUIT: '221 bye' };

/**
 * Undoes the quoted-printable encoding, in which PocketBase writes the body and the subject.
 * @param {string} text The encoded text.
 * @returns {string} The text.
 */
function decode(text) {
  const bytes = text
    .replace(/=\r?\n/g, '')
    .replace(/=([0-9A-F]{2})/gi, (_, hex) => String.fromCharCode(Number.parseInt(hex, 16)));

  return Buffer.from(bytes, 'latin1').toString('utf8');
}

/**
 * Prints what matters of an email.
 * @param {string} message The email, as it came.
 */
function print(message) {
  const header = name => message.match(new RegExp(`^${name}: (.*(?:\\r?\\n[ \\t].*)*)`, 'im'))?.[1];
  const subject = (header('Subject') ?? '').replace(/=\?utf-8\?q\?(.*?)\?=\s*/gi, (_, words) =>
    decode(words.replaceAll('_', ' '))
  );
  const links = new Set(decode(message).match(/https?:\/\/[^\s"'<>)\]]+/g));
  console.info(`\n📨 ${header('To')}: ${subject}\n${[...links].join('\n')}`);
}

const server = net.createServer(socket => {
  let pending = '';
  let isMessage = false;
  const answer = line => socket.write(`${line}\r\n`);

  socket.setEncoding('latin1');
  socket.on('error', () => socket.destroy());
  socket.on('data', chunk => {
    pending += chunk;

    for (;;) {
      const end = isMessage ? '\r\n.\r\n' : '\r\n';
      const index = pending.indexOf(end);
      if (index < 0) return;
      const text = pending.slice(0, index);
      pending = pending.slice(index + end.length);

      if (isMessage) {
        isMessage = false;
        // SMTP adds a dot to a line that starts with one.
        print(text.replace(/^\./gm, ''));
        answer('250 taken');
        continue;
      }

      const command = text.slice(0, 4).toUpperCase();
      isMessage = command === 'DATA';
      answer(ANSWERS[command] ?? '250 ok');
      if (command === 'QUIT') socket.end();
    }
  });
  answer('220 tracker');
});

server.on('error', error => {
  console.error(`❌ yarn tracker:pb:mail: ${error.message}`);
  process.exitCode = 1;
});
server.listen(MAIL_PORT, '127.0.0.1', () =>
  console.info(`📬 Waiting for the emails of the tracker on 127.0.0.1:${MAIL_PORT}`)
);
