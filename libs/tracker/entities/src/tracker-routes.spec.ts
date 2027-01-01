import { TRACKER_URLS } from './tracker-routes';

describe('TRACKER_URLS', () => {
  it('has the address of each screen', () => {
    expect(TRACKER_URLS).toEqual({
      expenses: '/expenses',
      more: '/more',
      tags: '/tags',
      bin: '/bin',
      settings: '/settings',
      login: '/login',
      forgotPassword: '/forgot-password',
      forgotPasswordSent: '/forgot-password-sent',
      resetPassword: '/reset-password',
    });
  });
});
