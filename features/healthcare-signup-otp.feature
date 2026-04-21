Feature: Sign-up with a temporary Maildrop email
  For disposable email only — not for real patient data.

  @integration @maildrop
  Scenario: Fill the OTP from the inbox
    Given I open the application
    When I enter the 6 digit code from Maildrop for "your-mailbox@maildrop.cc"
