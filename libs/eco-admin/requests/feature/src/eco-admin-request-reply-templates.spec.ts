import {
  ecoAdminReplyDate,
  ecoAdminReplyKind,
  ecoAdminReplyLanguage,
  ecoAdminReplyMentionsDay,
  ecoAdminReplyTemplate,
  ecoAdminReplyTextForDay,
} from './eco-admin-request-reply-templates';

describe('ecoAdminReplyKind', () => {
  it('tells an acknowledgment from a new date by the reply already sent', () => {
    expect(ecoAdminReplyKind({ type: 'ACCOUNT_DELETION', repliedAt: '' })).toBe('acknowledgment');
    expect(
      ecoAdminReplyKind({ type: 'ACCOUNT_DELETION', repliedAt: '2026-12-05 10:00:00.000Z' })
    ).toBe('newDate');
    expect(ecoAdminReplyKind({ type: 'CONTACT', repliedAt: '' })).toBe('message');
  });
});

describe('ecoAdminReplyLanguage', () => {
  it('falls back to Catalan for a request with no language', () => {
    expect(ecoAdminReplyLanguage({ language: 'en' })).toBe('en');
    expect(ecoAdminReplyLanguage({ language: '' })).toBe('ca');
  });
});

describe('ecoAdminReplyDate', () => {
  it('writes the day as the reply mail does', () => {
    expect(ecoAdminReplyDate('2027-01-15', 'ca')).toBe('15 de gener de 2027');
    expect(ecoAdminReplyDate('2027-04-01', 'ca')).toBe("1 d'abril de 2027");
    expect(ecoAdminReplyDate('2027-01-15', 'es')).toBe('15 de enero de 2027');
    expect(ecoAdminReplyDate('2027-01-05', 'en')).toBe('January 5, 2027');
  });
});

describe('ecoAdminReplyTemplate', () => {
  it('acknowledges an account deletion in the language of the requester', () => {
    expect(ecoAdminReplyTemplate('acknowledgment', 'ca', null)).toContain("l'estem tramitant");
    expect(ecoAdminReplyTemplate('acknowledgment', 'es', '2027-01-15')).toBe(
      'Hemos recibido tu solicitud de supresión de la cuenta. La llevaremos a cabo a partir del 15 de enero de 2027.'
    );
    expect(ecoAdminReplyTemplate('acknowledgment', 'en', '2027-01-15')).toContain(
      'on or after January 15, 2027'
    );
  });

  it('reads well before a day that starts with a vowel sound in Catalan', () => {
    expect(ecoAdminReplyTemplate('acknowledgment', 'ca', '2027-04-01')).toContain(
      "a partir del dia 1 d'abril de 2027"
    );
  });

  it('has no text for a new date until a day is chosen, and none for a message', () => {
    expect(ecoAdminReplyTemplate('newDate', 'ca', null)).toBe('');
    expect(ecoAdminReplyTemplate('newDate', 'ca', '2027-02-03')).toContain(
      'ha canviat: la durem a terme a partir del dia 3 de febrer de 2027'
    );
    expect(ecoAdminReplyTemplate('message', 'ca', '2027-02-03')).toBe('');
  });

  it('promises no notice after the deletion', () => {
    const texts = (['ca', 'es', 'en'] as const).flatMap(language => [
      ecoAdminReplyTemplate('acknowledgment', language, null),
      ecoAdminReplyTemplate('acknowledgment', language, '2027-01-15'),
      ecoAdminReplyTemplate('newDate', language, '2027-01-15'),
    ]);

    for (const text of texts) {
      expect(text).not.toMatch(
        /avisarem|confirmarem|avisaremos|confirmaremos|let you know|confirm/i
      );
    }
  });
});

describe('ecoAdminReplyTextForDay', () => {
  const base = { kind: 'acknowledgment', language: 'ca' } as const;

  it('writes the template again while nobody edited the text', () => {
    const generated = ecoAdminReplyTemplate('acknowledgment', 'ca', null);

    expect(
      ecoAdminReplyTextForDay({
        ...base,
        text: generated,
        generated,
        previousDay: null,
        day: '2027-01-15',
      })
    ).toBe(ecoAdminReplyTemplate('acknowledgment', 'ca', '2027-01-15'));
  });

  it('goes back to the template without a date when the day is cleared', () => {
    const generated = ecoAdminReplyTemplate('acknowledgment', 'ca', '2027-01-15');

    expect(
      ecoAdminReplyTextForDay({
        ...base,
        text: generated,
        generated,
        previousDay: '2027-01-15',
        day: null,
      })
    ).toBe(ecoAdminReplyTemplate('acknowledgment', 'ca', null));
  });

  it('swaps the date inside an edited text that still states the previous one', () => {
    expect(
      ecoAdminReplyTextForDay({
        ...base,
        text: 'Hola Anna. Ho farem el 15 de gener de 2027, com vam parlar.',
        generated: 'something else',
        previousDay: '2027-01-15',
        day: '2027-01-20',
      })
    ).toBe('Hola Anna. Ho farem el 20 de gener de 2027, com vam parlar.');
  });

  it('leaves an edited text that does not state the date as it is', () => {
    const text = 'Hola Anna. Ho farem aviat.';

    expect(
      ecoAdminReplyTextForDay({
        ...base,
        text,
        generated: 'something else',
        previousDay: '2027-01-15',
        day: '2027-01-20',
      })
    ).toBe(text);
    expect(
      ecoAdminReplyTextForDay({
        ...base,
        text,
        generated: 'something else',
        previousDay: null,
        day: '2027-01-20',
      })
    ).toBe(text);
  });

  it('fills an empty new-date reply once a day is chosen', () => {
    expect(
      ecoAdminReplyTextForDay({
        kind: 'newDate',
        language: 'en',
        text: '',
        generated: '',
        previousDay: null,
        day: '2027-01-20',
      })
    ).toBe(
      'The planned date for deleting your account has changed: we will carry it out on or after January 20, 2027.'
    );
  });
});

describe('ecoAdminReplyMentionsDay', () => {
  it('finds the date written in the language of the reply', () => {
    expect(ecoAdminReplyMentionsDay('El 15 de gener de 2027.', '2027-01-15', 'ca')).toBe(true);
    expect(ecoAdminReplyMentionsDay('El 15 de gener de 2027.', '2027-01-15', 'es')).toBe(false);
    expect(ecoAdminReplyMentionsDay('Aviat.', '2027-01-15', 'ca')).toBe(false);
  });
});
