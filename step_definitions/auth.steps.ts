import { Given, When } from '@cucumber/cucumber';
import type { TestWorld } from '../support/world';
import { fillOtpFromMaildrop, signInWithEnvCredentials } from '../support/step-actions';

Given('I sign in using the username and password from the env file', async function (this: TestWorld) {
  await signInWithEnvCredentials(this.page, this.env);
});

Given('the user signs in with environment credentials', async function (this: TestWorld) {
  await signInWithEnvCredentials(this.page, this.env);
});

When('I enter the 6 digit code from Maildrop for {string}', async function (this: TestWorld, email: string) {
  await fillOtpFromMaildrop(this.page, this.env, email);
});

When('the user enters OTP from Maildrop into {string}', async function (this: TestWorld, email: string) {
  await fillOtpFromMaildrop(this.page, this.env, email);
});
