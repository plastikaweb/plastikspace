/**
 * What an administrator wrote for the requests whose write is not through yet (AREQ-07).
 *
 * In memory only, never stored: the text can hold personal data. Each draft belongs to whoever
 * wrote it, so an administrator who signs in after another one, in the same tab, is never offered
 * the other's text. Its owner finds it again for as long as the panel is not reloaded.
 */
export class EcoAdminRequestDrafts<Draft> {
  readonly #entries = new Map<string, { readonly owner: string; readonly draft: Draft }>();
  readonly #currentUser: () => string;

  /**
   * @param {() => string} currentUser Reads the id of the signed-in user, empty without a session.
   */
  constructor(currentUser: () => string) {
    this.#currentUser = currentUser;
  }

  /**
   * The draft of a request, when the signed-in user wrote it.
   * @param {string} id The request.
   * @returns {Draft | null} The draft, or null when there is none of theirs.
   */
  get(id: string): Draft | null {
    const entry = this.#entries.get(id);
    const user = this.#currentUser();

    return entry && user !== '' && entry.owner === user ? entry.draft : null;
  }

  /**
   * Keeps a draft as the signed-in user's.
   * @param {string} id The request.
   * @param {Draft} draft What was written.
   * @returns {void}
   */
  keep(id: string, draft: Draft): void {
    this.#entries.set(id, { owner: this.#currentUser(), draft });
  }

  /**
   * Forgets the draft of a request, whoever wrote it.
   * @param {string} id The request.
   * @returns {void}
   */
  drop(id: string): void {
    this.#entries.delete(id);
  }
}
