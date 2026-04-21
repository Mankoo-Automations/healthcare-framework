@smoke
Feature: Application smoke
  Quick check that the app URL from the .env file loads and looks right.
  CI uses https://example.com — the text below matches that page.

  Scenario: Open the application
    Given I open the application
    Then I should see text "Example Domain"
