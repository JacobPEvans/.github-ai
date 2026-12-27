// Shared constants for ai-workflows scripts

// Dependency update bots.
const dependencyBots = ['renovate[bot]', 'dependabot[bot]'];

// The release-please bot that opens release pull requests.
const RELEASE_BOT = 'jacobpevans-release-please[bot]';

// Pull request authors whose changes no model wrote: AI Review and
// verdict/merge pass them without a model. ai-review.yml repeats this list in
// job conditions; tests/bot-lists.test.js keeps them equal.
const noModelBots = ['renovate[bot]', RELEASE_BOT];

module.exports = { dependencyBots, RELEASE_BOT, noModelBots };
