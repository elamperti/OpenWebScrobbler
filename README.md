# Open Scrobbler

[![GitHub Actions](https://github.com/elamperti/OpenWebScrobbler/actions/workflows/test.yml/badge.svg)](https://github.com/elamperti/OpenWebScrobbler/actions) [![codecov](https://codecov.io/gh/elamperti/OpenWebScrobbler/graph/badge.svg?token=VbgOTPlw8v)](https://codecov.io/gh/elamperti/OpenWebScrobbler) [![Discord](https://img.shields.io/badge/Discord-online-green.svg?logo=discord)](https://discord.gg/vcbprTz) [![Patreon](https://img.shields.io/badge/Patreon-support-orange.svg)](https://www.patreon.com/OpenScrobbler)

![Screenshot](https://user-images.githubusercontent.com/910672/45590262-55333c00-b90b-11e8-9f95-c360d35ced5f.jpg)

## What is this?

An open source scrobbling client for the web. Just login and scrobble the track(s) you want! This tool lets you scrobble songs you heard on the radio, vinyls or at some place where you need to manually scrobble.

You may use it directly from here: [https://openscrobbler.com/](https://openscrobbler.com/)

What is _scrobbling_, you ask? It's tracking the music you listen to, using [last.fm](https://last.fm/).

## Help us make it better!

You can support development by [becoming a Patron](https://www.patreon.com/OpenScrobbler) (you'll have a distinct identifier in the application, get a sneak peek into what's coming next, and a few extra features! :sparkles: )

### Contributing

Contributions and suggestions are welcome. Please read the [contribution guidelines](https://github.com/elamperti/OpenWebScrobbler/blob/main/CONTRIBUTING.md) for more information. Issues labeled with ["help wanted"](https://github.com/elamperti/OpenWebScrobbler/issues?q=is%3Aissue+is%3Aopen+label%3A%22help+wanted%22) are great candidates if you don't know where to begin!

### Translations

To join the translators team, follow the link at the bottom of the language selector in the application ("Want to add your language?").

## Development setup

* Clone the repository
* Copy `.env` to `.env.development.local`, then set at least the required variables
  * You'll need a [Last.fm API account](https://www.last.fm/api/account/create) to be able to interact with Open Scrobbler (it's used for authentication and queries). Once you have your keys, fill in `REACT_APP_LASTFM_API_KEY`
  * `REACT_APP_API_URL` points at the Open Scrobbler API, which is a separate service. Leave it as `/api` to reach a locally running API through the dev server proxy, or set it to a full URL
* Run `yarn` to download the required libraries.
* Run `yarn start` to run the application.

The API keys for Discogs, Setlist.fm and Last.fm scrobbling live in the API, not here. Album search and scrobbling need it running; everything else works without it.

## Testing

Tests can be run with `yarn test`. E2E tests use [Playwright](https://playwright.dev/): run them with `yarn test:e2e`, or open the interactive UI mode with `yarn test:e2e:ui`. All network requests are mocked, so no Last.fm credentials are needed.

To check test coverage run `yarn test:coverage`

## Running the application

Just start it with `yarn start` (it will launch the application and Storybook). Use `yarn start:server` for the application alone.

## Building

The `build` script should be enough! :)

## Thank you!
One of the best things about open source is the great community around it. Open Scrobbler has several contributors and each one of them has made this tool better for everyone. Thanks to [all of them](https://github.com/elamperti/OpenWebScrobbler/graphs/contributors)!
