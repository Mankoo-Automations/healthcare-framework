/**
 * ---------------------------------------------------------------------------
 * EDIT THIS FILE when your application’s screens change.
 * Prefer stable attributes from your team (e.g. data-testid) in the first position.
 * ---------------------------------------------------------------------------
 */
export const AppLocators = {
  login: {
    username: '[data-testid="username"], input[name="username"], #username',
    password: '[data-testid="password"], input[type="password"], #password',
    submit: 'button[type="submit"], [data-testid="login"]',
  },
  otp: 'input[data-testid="otp"], input[name="otp"], input#otp',
};
