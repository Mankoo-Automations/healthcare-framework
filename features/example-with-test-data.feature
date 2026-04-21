@regression
Feature: Example — using Excel rows
  The sample workbook is built so the "Expected" column matches the CI smoke page (example.com).
  Change the Excel "Expected" cell when you point BASE_URL at your real app.

  Scenario: Load data and check the expected text appears
    Given I load test data "POS-LOGIN-001" from "positive" sheet
    And I open the application
    Then I should see the expected text from test data
