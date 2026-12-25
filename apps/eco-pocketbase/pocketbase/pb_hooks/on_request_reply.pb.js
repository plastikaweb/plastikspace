/// <reference path="../pb_data/types.d.ts" />

/**
 * NOT-07 (contract in apps/eco-admin/REQUIREMENTS.md §5.6; AREQ-07, AREQ-09): the reply an
 * administrator writes on a tenant_requests row is mailed to whoever filed the request, in the
 * cooperative's name. From is the platform sender under the cooperative's name, and Reply-To
 * the cooperative's own address. A new planned date on a pending account deletion, written
 * without a reply, is mailed as a short notice.
 *
 * The mail goes out BEFORE the row is written. This handler runs once the record is valid and
 * right before its UPDATE. When the send fails it throws, the UPDATE never runs and the client
 * gets an error with the request as it was. So a reply stored by an update, and the repliedAt
 * that tenant_requests.pb.js stamps with it, mean that the SMTP server accepted the mail.
 * The reverse does not hold: a mail can be accepted and the write fail after it. That case is
 * logged ("mail sent but ...") and repeating the write sends the mail again.
 *
 * A reply or a planned date cannot be written inside a transaction (Batch API,
 * runInTransaction): nobody knows there whether the write will stay, and the SMTP exchange
 * would hold the one connection every write of the database goes through.
 *
 * Nothing the requester typed (name, message) goes into the mail: on the public forms the
 * address is unverified, and the mail must not carry a stranger's text to it.
 *
 * Any update sends, the Dashboard's included: a model hook cannot tell who writes. A record
 * created with a reply (an import) sends nothing.
 *
 * While a send is on its way, any other write on that request outside a transaction is refused
 * with 409: it would land under a mail that has already gone. Each cooperative sends at most
 * QUOTA mails an hour, so one administrator's token cannot mail any text to any address
 * without limit under the platform's sender.
 *
 * Code that saves the same Record object twice must read it again before the second save: the
 * object keeps the original it was read with, and the hook would take the second save for a
 * conflict (404).
 *
 * Every helper lives inside the handler, as in tenant_requests.pb.js.
 */
onRecordUpdateExecute(e => {
  // RGPD art. 12.4: a refused erasure says where to complain (owner's ruling, 2026-12-05).
  const REFUSAL_NOTICE = true;
  // A send older than this hangs (the SMTP client has no timeout) and stops blocking its request.
  const CLAIM_MS = 120000;
  // Mails one cooperative may send in an hour.
  const QUOTA = 30;
  const QUOTA_MS = 3600000;

  const row = e.record;
  const before = row.original();
  const type = row.getString('type');
  const status = row.getString('status');
  const reply = row.getString('reply');
  const planned = row.getDateTime('plannedExecutionAt');
  const plannedBefore = before.getDateTime('plannedExecutionAt');
  const isOpenDeletion = type === 'ACCOUNT_DELETION' && status === 'PENDING';

  // A refused erasure must reach the person with its reason and the art. 12.4 notice, so it
  // carries a reply of its own: a reply written before may be an acknowledgment, and would be
  // mailed as "the reason". Only a request whose address is masked or empty (B-37) closes
  // without one, since nothing can be mailed to it.
  const isRefusedErasure =
    type === 'ACCOUNT_DELETION' &&
    status === 'DISMISSED' &&
    before.getString('status') !== 'DISMISSED';
  const rowAddress = row.getString('email');
  if (
    isRefusedErasure &&
    (reply === '' || reply === before.getString('reply')) &&
    rowAddress !== '' &&
    !/\.invalid$/i.test(rowAddress)
  ) {
    const message =
      'A refused account deletion needs its reason as a new reply. Nothing was saved.';

    throw new ApiError(400, message, {
      reply: new ValidationError('not07_refusal_needs_reason', message),
    });
  }

  // What this write tells the requester: a reply, a planned date on its own, or nothing.
  // Emptying a field tells nothing, and neither does writing the value it already had.
  // The first test covers every write tenant_requests.pb.js stamps repliedAt on.
  let kind = '';
  if (reply !== '' && reply !== before.getString('reply')) {
    kind = 'reply';
  } else if (isOpenDeletion && !planned.isZero() && !planned.equal(plannedBefore)) {
    kind = 'date';
  }

  const store = e.app.store();
  const claimKey = 'not07:' + row.id;
  // A write that mails nothing goes through, unless a send on this request is in progress:
  // it would land under a mail that has already gone. A write inside a transaction never waits
  // on a mail (the erasure of an account empties `user` in one).
  const writeWithoutMail = () => {
    const heldSince = store.get(claimKey);
    if (!e.app.isTransactional() && heldSince && Date.now() - heldSince < CLAIM_MS) {
      const message = 'A reply to this request is being sent right now. Nothing was saved.';

      throw new ApiError(409, message, { status: new ValidationError('not07_in_flight', message) });
    }

    // Only the columns this write changes: a reply written by a send that ended after this
    // write's record was read must not be overwritten with the old copy.
    row.ignoreUnchangedFields(true);
    e.next();
  };

  if (!kind) {
    writeWithoutMail();

    return;
  }

  const log = e.app.logger();
  const tenant = e.app.findRecordById('tenants', row.getString('tenant'));

  // A date is the day its instant falls on in the cooperative's time zone. Go's time zones,
  // not Intl: this VM has none. A zone that does not load gives UTC with no error, hence the
  // check.
  const zoneName = tenant.getString('timezone') || 'Europe/Madrid';
  const zone = new Timezone(zoneName);
  if (zone.string() !== zoneName) {
    log.warn(
      'NOT-07 time zone not loaded: days are read in UTC',
      'request',
      row.id,
      'zone',
      zoneName
    );
  }

  const ymd = dateTime => dateTime.time().in(zone).format('2006-01-02');

  // The same day at another time of day is the date the requester already has.
  if (kind === 'date' && !plannedBefore.isZero() && ymd(planned) === ymd(plannedBefore)) {
    writeWithoutMail();

    return;
  }

  // An ApiError thrown here keeps its status on the way out; the field says what was refused.
  const refuse = (httpStatus, code, message) => {
    const data = {};
    data[kind === 'date' ? 'plannedExecutionAt' : 'reply'] = new ValidationError(code, message);

    return new ApiError(httpStatus, message, data);
  };

  if (kind === 'reply' && reply.trim() === '') {
    throw refuse(400, 'not07_blank_reply', 'A reply made only of spaces cannot be sent.');
  }

  if (e.app.isTransactional()) {
    throw refuse(
      400,
      'not07_in_transaction',
      'A reply or a planned date cannot be written inside a transaction.'
    );
  }

  // An erasure or an exit is filed by the signed-in member, so the link to the account is
  // proven: the mail goes to the account's address as it is now, which may have changed since
  // (owner, 2026-12-05). A signup or a message keeps the address it was sent with, which nobody
  // verified. The erasure of an account masks the address under the reserved .invalid
  // domain (B-37).
  let to = row.getString('email');
  const isMemberRequest = type === 'ACCOUNT_DELETION' || type === 'MEMBERSHIP_TERMINATION';
  if (isMemberRequest && row.getString('user')) {
    try {
      to = e.app.findRecordById('users', row.getString('user')).getString('email') || to;
    } catch (_) {
      // The account is gone and PocketBase has not emptied the link yet: the row's address.
    }
  }
  if (!/^[^\s<>(),;:"@]+@[^\s<>(),;:"@]+$/.test(to) || /\.invalid$/i.test(to)) {
    throw refuse(
      400,
      'not07_no_address',
      'This request has no address to answer. Nothing was saved.'
    );
  }

  // Without SMTP PocketBase falls back to sendmail, which drops Reply-To.
  const settings = e.app.settings();
  if (!settings.smtp.enabled || !settings.meta.senderAddress) {
    throw refuse(
      503,
      'not07_mail_not_configured',
      'No SMTP server or sender address on this instance. Nothing was saved.'
    );
  }

  // A header value: one line, no control characters.
  const oneLine = (value, max) =>
    String(value || '')
      .replace(/[\u0000-\u001f\u007f]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, max);
  const escapeHtml = value =>
    String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  const coop =
    oneLine(tenant.getString('name'), 80) || oneLine(settings.meta.senderName, 80) || 'Botiga Eco';
  // The From name goes out as written: neither PocketBase nor its mailer quotes it, so a comma
  // or an address in it would make a second sender. The header gets the name without the
  // characters RFC 5322 reserves; the subject and the body keep it whole.
  const asDisplayName = value =>
    value
      .replace(/[\\"(),:;<>@[\]]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  const fromName =
    asDisplayName(coop) || asDisplayName(oneLine(settings.meta.senderName, 80)) || 'Botiga Eco';
  // ASCII only: the mailer encodes a header value with any other character, and an encoded
  // Reply-To is no address.
  const replyTo = tenant.getString('email').trim();
  const hasReplyTo =
    /^[\x21-\x7e]+$/.test(replyTo) &&
    /^[^\s<>(),;:"@]+@[^\s<>(),;:"@]+\.[^\s<>(),;:"@]+$/.test(replyTo);

  // No address in a log line: an SMTP error often quotes the recipient, at times without its
  // domain. The addresses this mail carries go first, then anything shaped like one.
  const redact = err => {
    let text = String(err);
    [to, to.split('@')[0], replyTo].forEach(known => {
      if (known.length > 1) {
        text = text.split(known).join('<address>');
      }
    });

    return text.replace(/[^\s<>"]+@[^\s<>"]+/g, '<address>').slice(0, 300);
  };

  // The language of the fixed text: the row's; with none, Catalan when the cooperative offers
  // it (or lists nothing), else its first language.
  const offered = tenant.getStringSlice('languages');
  let lang = row.getString('language');
  if (!lang) {
    let offersCatalan = offered.length === 0;
    for (let i = 0; i < offered.length; i++) {
      offersCatalan = offersCatalan || offered[i] === 'ca';
    }

    lang = offersCatalan ? 'ca' : offered[0];
  }

  const translations = {
    ca: {
      months: [
        'de gener',
        'de febrer',
        'de març',
        "d'abril",
        'de maig',
        'de juny',
        'de juliol',
        "d'agost",
        'de setembre',
        "d'octubre",
        'de novembre',
        'de desembre',
      ],
      day: (day, month, year) => `${day} ${month} de ${year}`,
      title: {
        SIGNUP: "Resposta a la teva sol·licitud d'alta",
        ACCOUNT_DELETION: 'Resposta a la teva sol·licitud de supressió del compte',
        MEMBERSHIP_TERMINATION: 'Resposta a la teva sol·licitud de baixa',
        CONTACT: 'Resposta al teu missatge',
      },
      replied: {
        SIGNUP: "ha respost a la sol·licitud d'alta que vas enviar el dia {date}:",
        ACCOUNT_DELETION:
          'ha respost a la sol·licitud de supressió del compte que vas enviar el dia {date}:',
        MEMBERSHIP_TERMINATION:
          'ha respost a la sol·licitud de baixa que vas enviar el dia {date}:',
        CONTACT: 'ha respost al missatge que vas enviar el dia {date}:',
      },
      // A cooperative cannot refuse a voluntary exit (AREQ-06): it can only close that request.
      dismissed: {
        SIGNUP: "no ha acceptat la sol·licitud d'alta que vas enviar el dia {date}. El motiu:",
        ACCOUNT_DELETION:
          'no ha acceptat la sol·licitud de supressió del compte que vas enviar el dia {date}. El motiu:',
        MEMBERSHIP_TERMINATION:
          "ha tancat sense tramitar la sol·licitud de baixa que vas enviar el dia {date}. Això no vol dir que se t'hagi denegat la baixa. El motiu:",
        CONTACT: 'ha respost al missatge que vas enviar el dia {date}:',
      },
      planned: date => `Data prevista per a la supressió del compte: a partir del dia ${date}.`,
      refusal:
        "Si no estàs d'acord amb aquesta resposta, pots presentar una reclamació davant l'Agència Espanyola de Protecció de Dades (www.aepd.es) i exercir accions judicials (article 12.4 del Reglament general de protecció de dades).",
      dateTitle: 'Data prevista per a la supressió del teu compte',
      dateIntro:
        "t'informa de la data prevista per executar la supressió del compte que vas sol·licitar el dia {date}:",
      dateBox: date => `A partir del dia ${date}`,
      replaces: date => `Aquesta data substitueix la que et van comunicar abans: ${date}.`,
      canReply: name => `Pots respondre a aquest correu: ${name} rebrà la teva resposta.`,
      cannotReply: (email, phone, name) =>
        `Aquesta adreça no rep respostes. Per continuar la conversa, ${[email ? `escriu a ${email}` : '', phone ? `truca al ${phone}` : ''].filter(Boolean).join(' o ') || `posa't en contacte amb ${name}`}.`,
      why: name =>
        `Reps aquest correu perquè ${name} ha rebut una sol·licitud o un missatge que indicava aquesta adreça. Si no l'has enviat tu, pots ignorar aquest correu.`,
      whyAccount: name =>
        `Reps aquest correu perquè s'ha fet una sol·licitud des del teu compte a ${name}. Si no l'has feta tu, avisa'ls de seguida.`,
    },
    es: {
      months: [
        'enero',
        'febrero',
        'marzo',
        'abril',
        'mayo',
        'junio',
        'julio',
        'agosto',
        'septiembre',
        'octubre',
        'noviembre',
        'diciembre',
      ],
      day: (day, month, year) => `${day} de ${month} de ${year}`,
      title: {
        SIGNUP: 'Respuesta a tu solicitud de alta',
        ACCOUNT_DELETION: 'Respuesta a tu solicitud de supresión de la cuenta',
        MEMBERSHIP_TERMINATION: 'Respuesta a tu solicitud de baja',
        CONTACT: 'Respuesta a tu mensaje',
      },
      replied: {
        SIGNUP: 'ha respondido a la solicitud de alta que enviaste el día {date}:',
        ACCOUNT_DELETION:
          'ha respondido a la solicitud de supresión de la cuenta que enviaste el día {date}:',
        MEMBERSHIP_TERMINATION: 'ha respondido a la solicitud de baja que enviaste el día {date}:',
        CONTACT: 'ha respondido al mensaje que enviaste el día {date}:',
      },
      dismissed: {
        SIGNUP: 'no ha aceptado la solicitud de alta que enviaste el día {date}. El motivo:',
        ACCOUNT_DELETION:
          'no ha aceptado la solicitud de supresión de la cuenta que enviaste el día {date}. El motivo:',
        MEMBERSHIP_TERMINATION:
          'ha cerrado sin tramitar la solicitud de baja que enviaste el día {date}. Esto no significa que se te haya denegado la baja. El motivo:',
        CONTACT: 'ha respondido al mensaje que enviaste el día {date}:',
      },
      planned: date => `Fecha prevista de la supresión de la cuenta: a partir del día ${date}.`,
      refusal:
        'Si no estás de acuerdo con esta respuesta, puedes presentar una reclamación ante la Agencia Española de Protección de Datos (www.aepd.es) y ejercitar acciones judiciales (artículo 12.4 del Reglamento general de protección de datos).',
      dateTitle: 'Fecha prevista para la supresión de tu cuenta',
      dateIntro:
        'te informa de la fecha prevista para ejecutar la supresión de la cuenta que solicitaste el día {date}:',
      dateBox: date => `A partir del día ${date}`,
      replaces: date => `Esta fecha sustituye a la que te comunicaron antes: ${date}.`,
      canReply: name => `Puedes responder a este correo: ${name} recibirá tu respuesta.`,
      cannotReply: (email, phone, name) =>
        `Esta dirección no recibe respuestas. Para continuar la conversación, ${[email ? `escribe a ${email}` : '', phone ? `llama al ${phone}` : ''].filter(Boolean).join(' o ') || `ponte en contacto con ${name}`}.`,
      why: name =>
        `Recibes este correo porque ${name} ha recibido una solicitud o un mensaje que indicaba esta dirección. Si no lo enviaste tú, puedes ignorar este correo.`,
      whyAccount: name =>
        `Recibes este correo porque se hizo una solicitud desde tu cuenta en ${name}. Si no la hiciste tú, avísales cuanto antes.`,
    },
    en: {
      months: [
        'January',
        'February',
        'March',
        'April',
        'May',
        'June',
        'July',
        'August',
        'September',
        'October',
        'November',
        'December',
      ],
      day: (day, month, year) => `${month} ${day}, ${year}`,
      title: {
        SIGNUP: 'Reply to your membership request',
        ACCOUNT_DELETION: 'Reply to your account deletion request',
        MEMBERSHIP_TERMINATION: 'Reply to your request to leave the cooperative',
        CONTACT: 'Reply to your message',
      },
      replied: {
        SIGNUP: 'has replied to the membership request you sent on {date}:',
        ACCOUNT_DELETION: 'has replied to the account deletion request you sent on {date}:',
        MEMBERSHIP_TERMINATION:
          'has replied to the request you sent on {date} to leave the cooperative:',
        CONTACT: 'has replied to the message you sent on {date}:',
      },
      dismissed: {
        SIGNUP: 'has not accepted the membership request you sent on {date}. The reason:',
        ACCOUNT_DELETION:
          'has not accepted the account deletion request you sent on {date}. The reason:',
        MEMBERSHIP_TERMINATION:
          'has closed the request you sent on {date} to leave the cooperative without acting on it. This does not mean your request to leave was turned down. The reason:',
        CONTACT: 'has replied to the message you sent on {date}:',
      },
      planned: date => `Your account is scheduled to be deleted on or after ${date}.`,
      refusal:
        'If you disagree with this reply, you can file a complaint with the Spanish Data Protection Agency (www.aepd.es) or take legal action (Article 12(4) of the General Data Protection Regulation).',
      dateTitle: 'Planned deletion date for your account',
      dateIntro: 'has set a planned date for the account deletion you requested on {date}:',
      dateBox: date => `On or after ${date}`,
      replaces: date => `This date replaces the one you were given earlier: ${date}.`,
      canReply: name => `You can reply to this email; ${name} will receive your reply.`,
      cannotReply: (email, phone, name) =>
        `This address does not receive replies. To continue the conversation, ${[email ? `write to ${email}` : '', phone ? `call ${phone}` : ''].filter(Boolean).join(' or ') || `contact ${name}`}.`,
      why: name =>
        `You are receiving this email because ${name} received a request or message that gave this email address. If that wasn't you, you can ignore this email.`,
      whyAccount: name =>
        `You are receiving this email because a request was made from your account with ${name}. If you did not make it, let them know right away.`,
    },
  };
  if (!translations[lang]) {
    lang = 'ca';
  }

  const t = translations[lang];
  const say = (level, message, detail) =>
    log[level](
      message,
      'request',
      row.id,
      'tenant',
      tenant.id,
      'type',
      type,
      'kind',
      kind,
      'lang',
      lang,
      'detail',
      detail || ''
    );
  const dayOf = dateTime => {
    const parts = ymd(dateTime).split('-');

    return t.day(Number(parts[2]), t.months[Number(parts[1]) - 1], parts[0]);
  };

  const isDismissal = status === 'DISMISSED';
  const plannedOn = planned.isZero() ? '' : dayOf(planned);
  const replacedDay =
    isOpenDeletion && plannedOn && !plannedBefore.isZero() && ymd(planned) !== ymd(plannedBefore)
      ? dayOf(plannedBefore)
      : '';
  const notes = [];
  let title = '';
  let intro = '';
  let box = '';

  if (kind === 'reply') {
    title = t.title[type] || t.title.CONTACT;
    intro = (isDismissal ? t.dismissed : t.replied)[type] || t.replied.CONTACT;
    box = reply;

    // The text is free, so the date it should name also goes in a line of its own.
    if (isOpenDeletion && plannedOn) {
      notes.push(t.planned(plannedOn));
    }

    if (REFUSAL_NOTICE && isDismissal && type === 'ACCOUNT_DELETION') {
      notes.push(t.refusal);
    }
  } else {
    // The stored reply may name the old date: the notice carries the new one alone.
    title = t.dateTitle;
    intro = t.dateIntro;
    box = t.dateBox(plannedOn);
  }

  if (replacedDay) {
    notes.push(t.replaces(replacedDay));
  }

  const lead = intro.replace('{date}', dayOf(row.getDateTime('created')));
  // Without a usable Reply-To the footer gives the cooperative's address as text (it may hold
  // characters a header cannot) and its phone, which the schema requires.
  const contactEmail = /@/.test(replyTo) ? replyTo : '';
  const contactPhone = oneLine(tenant.getString('phone'), 40);
  const footer = [
    hasReplyTo ? t.canReply(coop) : t.cannotReply(contactEmail, contactPhone, coop),
    isMemberRequest ? t.whyAccount(coop) : t.why(coop),
  ];

  // An envelope around the cooperative's own words: no greeting and no sign-off of its own.
  const html = `
    <div lang="${lang}" style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #1a1d12; max-width: 600px; margin: 0 auto; line-height: 1.6; background-color: #ffffff; border: 1px solid #eef3d8; border-radius: 16px; overflow: hidden;">
      <div style="padding: 40px 20px; text-align: center; background-color: #f9fbe9; border-bottom: 1px solid #eef3d8;">
        <h2 style="color: #457b2e; margin: 0; font-size: 26px; font-weight: 700; letter-spacing: -0.5px;">${escapeHtml(title)}</h2>
      </div>
      <div style="padding: 40px 32px;">
        <p style="font-size: 16px; color: #333; margin-top: 0;"><strong>${escapeHtml(coop)}</strong> ${escapeHtml(lead)}</p>
        <div style="font-size: 16px; color: #1a1d12; background-color: #f1f4e4; padding: 16px 20px; border-radius: 12px; border-left: 4px solid #457b2e; margin: 24px 0; overflow-wrap: anywhere; word-break: break-word;">
          ${escapeHtml(box).replace(/\r\n|\r|\n/g, '<br>')}
        </div>
        ${notes.map(note => `<p style="font-size: 16px; color: #333;">${escapeHtml(note)}</p>`).join('')}
        <div style="margin-top: 48px; padding-top: 24px; border-top: 1px solid #eef3d8;">
          ${footer.map(line => `<p style="font-size: 14px; color: #5c6144; margin: 0 0 8px;">${escapeHtml(line)}</p>`).join('')}
        </div>
      </div>
    </div>
  `;

  const headers = {};
  if (hasReplyTo) {
    headers['Reply-To'] = replyTo;
  } else {
    say('warn', 'NOT-07 mail goes without Reply-To: the cooperative has no usable address');
  }

  const message = new MailerMessage({
    from: { address: settings.meta.senderAddress, name: fromName },
    to: [{ address: to }],
    subject: oneLine(`${title} - ${coop}`, 160),
    html: html,
    headers: headers,
  });

  // One send per request at a time in this process. The callback runs under the store's lock,
  // so it must not call the store. A claim older than CLAIM_MS belongs to a send that hangs.
  const startedAt = Date.now();
  let hasClaim = false;

  store.setFunc(claimKey, heldSince => {
    if (heldSince && startedAt - heldSince < CLAIM_MS) {
      return heldSince;
    }

    hasClaim = true;

    return startedAt;
  });

  if (!hasClaim) {
    throw refuse(
      409,
      'not07_in_flight',
      'A reply to this request is being sent right now. Nothing was saved.'
    );
  }

  // The row as the API read it, against the row as stored now. The API checked its rule when it
  // read the row, and a send takes its time: a write that landed since (someone resolved or
  // answered the request, the account was erased) must be neither mailed over nor undone.
  // Before the send any change counts. After it, only what contradicts the mail: a column this
  // write does not change is kept by the UPDATE (ignoreUnchangedFields below), and refusing then
  // would invite a retry that mails the person twice.
  const stateOf = (record, isWhole) => {
    const parts = [
      record.getString('status'),
      record.getString('reply'),
      record.getString('email'),
      record.getDateTime('plannedExecutionAt').string(),
    ];
    if (isWhole) {
      parts.push(record.getString('user'), record.getDateTime('updated').string());
    }

    return parts.join('\n');
  };
  // { record } when the row is there, { error } when it is not or cannot be read.
  const readNow = () => {
    try {
      return { record: e.app.findRecordById('tenant_requests', row.id) };
    } catch (err) {
      return { error: err };
    }
  };
  const isGone = err => /no rows/i.test(String(err));
  // The panel shows a 404 as "someone got there first" and reloads, without inviting a retry.
  const changedAfterSend = (logLine, err) => {
    say('error', logLine, err ? redact(err) : '');

    return refuse(
      404,
      'not07_changed_after_send',
      'The mail was sent, but the request changed meanwhile and nothing was saved.'
    );
  };

  try {
    const first = readNow();
    if (first.error && !isGone(first.error)) {
      say('warn', 'NOT-07 the request could not be read, nothing sent', redact(first.error));
    }

    if (first.error || stateOf(first.record, true) !== stateOf(before, true)) {
      throw refuse(
        404,
        'not07_conflict',
        'The request changed while this reply was on its way. Nothing was sent.'
      );
    }

    // The hour starts with the cooperative's first mail; the count is "since|count", in memory.
    const quotaKey = 'not07:quota:' + tenant.id;
    let isOverQuota = false;
    store.setFunc(quotaKey, held => {
      const parts = String(held || '').split('|');
      const windowStart = Number(parts[0]) || 0;
      const count = Number(parts[1]) || 0;
      if (startedAt - windowStart >= QUOTA_MS) {
        return startedAt + '|1';
      }

      if (count >= QUOTA) {
        isOverQuota = true;

        return held;
      }

      return windowStart + '|' + (count + 1);
    });

    if (isOverQuota) {
      say('warn', 'NOT-07 the cooperative reached its hourly quota, nothing sent');

      throw refuse(
        429,
        'not07_too_many',
        'This cooperative has sent all the replies it may send in an hour. Nothing was saved: try again later.'
      );
    }

    // Logged before the send: a restart in the middle (a deploy of pb_hooks) leaves this line
    // without its "mail sent", the only trace of a mail that may have gone.
    say('info', 'NOT-07 sending');

    try {
      e.app.newMailClient().send(message);
    } catch (err) {
      // An error can also come after the server took the whole message, so it may still arrive.
      say('warn', 'NOT-07 send failed or unconfirmed, nothing written', redact(err));

      throw refuse(
        503,
        'not07_mail_failed',
        'The mail could not be sent. Nothing was saved: try again.'
      );
    }

    say('info', 'NOT-07 mail sent');

    // The send took its time: check again before writing over the row.
    const second = readNow();
    if (second.error) {
      throw changedAfterSend(
        isGone(second.error)
          ? 'NOT-07 mail sent but the request was deleted meanwhile, nothing written'
          : 'NOT-07 mail sent but the request could not be read again, nothing written',
        isGone(second.error) ? null : second.error
      );
    }

    if (stateOf(second.record, false) !== stateOf(before, false)) {
      throw changedAfterSend('NOT-07 mail sent but the request changed meanwhile, nothing written');
    }

    // An UPDATE writes every column of the record by default. Writing only the ones this update
    // changes keeps whatever lands on the others between the check above and the UPDATE.
    row.ignoreUnchangedFields(true);

    try {
      e.next();
    } catch (err) {
      say('error', 'NOT-07 mail sent but the write failed', redact(err));

      throw err;
    }

    // The UPDATE reports no error when a transaction deleted the row while it waited for the
    // database: read what was stored.
    const stored = readNow();
    const isStored =
      !stored.error &&
      (kind === 'reply'
        ? stored.record.getString('reply') === reply
        : stored.record.getDateTime('plannedExecutionAt').equal(planned));
    if (!isStored) {
      throw changedAfterSend(
        'NOT-07 mail sent but the write did not land',
        stored.error && !isGone(stored.error) ? stored.error : null
      );
    }
  } finally {
    // In one step: a claim another send took over in between is not this one's to free.
    store.setFunc(claimKey, held => (held === startedAt ? null : held));
  }
}, 'tenant_requests');
