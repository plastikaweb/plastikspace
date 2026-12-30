import { EnvironmentProviders, Provider } from '@angular/core';
import { POCKETBASE_INSTANCE } from '@plastik/core/api-pocketbase';
import { providePocketBaseEnv } from '@plastik/core/environments';
import { TrackerTag } from '@plastik/tracker/entities';
import PocketBase, { BaseAuthStore } from 'pocketbase';

/** What a request asks for: the method and the collection, with the id when it has one. */
export type Route = `${'GET' | 'POST' | 'PATCH' | 'DELETE'} ${string}`;
export type Answer = (body: Partial<TrackerTag>) => Response | Promise<Response>;

export const tag = (id: string, name: string, archived = false): Partial<TrackerTag> => ({
  id,
  owner: 'ana',
  name,
  color: 'verd',
  icon: 'home',
  archived,
});

export const TAGS = [tag('llum', 'llum'), tag('optica', 'òptica'), tag('gym', 'gimnàs', true)];

/** Two months of «òptica» and one of «llum». */
const USES = [
  { tag: 'optica', count: 2 },
  { tag: 'llum', count: 3 },
  { tag: 'optica', count: 4 },
];

export const json = (body: object, status = 200): Response =>
  new Response(JSON.stringify(body), { status });
export const pageOf = (items: object[]): Response => json({ page: 1, perPage: 1000, items });
export const refuse = (status: number): Response => json({ status, message: 'No.' }, status);
export const createTag: Answer = body => json({ id: `new-${body.name}`, ...body });
export const noConnection = (): never => {
  throw new TypeError('Failed to fetch');
};

/** A PocketBase with the tags of Ana, for the specs. Its `fetch` stands in for the global one. */
export class TagsServerMock {
  // What it answers. A test changes the routes it needs.
  readonly answers = new Map<Route, Answer>([
    ['GET tags', () => pageOf(TAGS)],
    ['GET monthly_tag_totals', () => pageOf(USES)],
    ['POST tags', createTag],
  ]);
  /** What it was asked for, in order. */
  requests: { route: Route; url: URL; body: Partial<TrackerTag> }[] = [];

  /**
   * The routes it was asked for.
   * @returns {Route[]} In order.
   */
  routes(): Route[] {
    return this.requests.map(({ route }) => route);
  }

  /**
   * Makes a route wait for its answer.
   * @param {Route} route The route.
   * @returns {(response: Response) => void} What answers it.
   */
  hold(route: Route): (response: Response) => void {
    let settle: (response: Response) => void = () => undefined;
    const held = new Promise<Response>(resolve => (settle = resolve));

    this.answers.set(route, () => held);

    return response => settle(response);
  }

  readonly fetch = async (input: string, init: RequestInit = {}): Promise<Response> => {
    const url = new URL(input);
    const path = url.pathname.replace('/api/collections/', '').replace('/records', '');
    const route = `${init.method ?? 'GET'} ${path}` as Route;
    const body = init.body ? (JSON.parse(String(init.body)) as Partial<TrackerTag>) : {};

    this.requests.push({ route, url, body });

    const answer = this.answers.get(route);

    if (!answer) {
      throw new Error(`Nothing answers ${route}`);
    }

    const response = await answer(body);

    // As a real `fetch` does when the SDK cancels the request.
    if (init.signal?.aborted) {
      throw new DOMException('Aborted', 'AbortError');
    }

    return response;
  };
}

/**
 * What makes the PocketBase services ask the server of the specs.
 * @returns {(Provider | EnvironmentProviders)[]} The environment and the SDK, with nobody signed in.
 */
export function tagsServerProviders(): (Provider | EnvironmentProviders)[] {
  return [
    providePocketBaseEnv({
      production: false,
      name: 'tracker',
      baseApiUrl: 'http://tracker.test/',
      client: '',
      environment: 'development',
    }),
    {
      provide: POCKETBASE_INSTANCE,
      useValue: new PocketBase('http://tracker.test', new BaseAuthStore()),
    },
  ];
}
