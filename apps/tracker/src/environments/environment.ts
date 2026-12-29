import { EnvironmentPocketBase } from '@plastik/core/environments';

export const environment: EnvironmentPocketBase = {
  production: true,
  name: 'tracker',
  // The app has no server yet: PUB-03 creates it and puts its address here. `.invalid` never resolves,
  // so a build published before that signs nobody in.
  baseApiUrl: 'https://tracker.invalid/',
  client: '',
  environment: 'production',
};
