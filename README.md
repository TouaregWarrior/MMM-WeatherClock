# MMM-WeatherClock

A compact clock and current temperature display for [MagicMirror²](https://magicmirror.builders/) by TouaregWarrior.

## Example

![screenshot](MMM-WeatherClock.png)

## Features

Choose a 12 or 24-hour clock, optional seconds and a custom date format. The weather panel shows the current temperature in Celsius with an optional feels-like reading and bundled weather icons.

The header displays your chosen title. The clock updates every second. Weather refreshes independently. Failed refreshes show "Last known" beside the date until a fresh reading arrives.

## Requirements

MagicMirror², Node.js 20 or newer compatible with your MagicMirror installation, npm, internet access and an [OpenWeather](https://openweathermap.org/) current weather API key. The key is visible to clients that can access your mirror. Keep your configuration private.

The module uses the [Current Weather API](https://openweathermap.org/api/current) at `/data/2.5/weather`. No One Call subscription is required for this endpoint. The default date and clock work without npm installation. For advanced Moment patterns such as `Do` or `LL`, run `npm install --omit=dev` in the module folder. If Moment is unavailable, the module uses the default date format.

## Installation

Extract the folder to `~/MagicMirror/modules/MMM-WeatherClock/`. Rename GitHub’s `MMM-WeatherClock-main` folder if needed. Keep the bundled icons folder beside the JavaScript file. Disable the old weather and clock entries.

To install from GitHub, run

```sh
cd ~/MagicMirror/modules
git clone https://github.com/TouaregWarrior/MMM-WeatherClock.git
cd MMM-WeatherClock
# Optional for advanced date formats
npm install --omit=dev
```

## Updating

For ZIP installs, replace the entire module folder. Include both `node_helper.js` and `weather.js`, then restart MagicMirror. Existing city IDs and location settings still work. For Git installs run

```sh
cd ~/MagicMirror/modules/MMM-WeatherClock
git pull
# Optional for advanced date formats
npm install --omit=dev
```

Restart MagicMirror after installation or updates. For PM2 use `pm2 restart MagicMirror` if that is your process name.

## Configuration
 
Use `width: "100%"` to follow your column and `maxWidth: "450px"` to cap the size. The two rows can shrink independently for longer dates or wider readings.

Add this entry to the existing `modules` array in `config/config.js`. Replace `YOUR_API_KEY` with your own key.

```js
{
  module: "MMM-WeatherClock",
  position: "top_left",
  config: {
    appid: "YOUR_API_KEY",
    location: "Doncaster",
    latitude: 53.2000,
    longitude: -1.1000
  }
},
```

Choose a point on a map and copy its decimal coordinates in latitude, longitude order. Enter both as numbers without quotes. The location name is the display label. A partial or invalid pair displays “Check coordinates” and prevents an incorrect lookup.

Existing configurations can omit both coordinates. WeatherClock then uses the city ID, or the city name if `locationID` is empty. OpenWeather has deprecated these built-in lookups. Coordinates take priority even if an ID is present.

Full example

```js
{
  module: "MMM-WeatherClock",
  position: "top_left",
  config: {
    header: "Weather Clock",
    latitude: 53.5228, longitude: -1.1285,
    location: "Doncaster", locationID: "2651123", appid: "YOUR_API_KEY",
    dateFormat: "dddd, D MMMM", showSeconds: true, timeFormat: 24,
    width: "100%", maxWidth: "450px",
    colorIcon: true, showLocation: true, showFeelsLike: false,
    updateInterval: 600000
  }
},
```

## Configuration Options

[config.schema.json](config.schema.json) describes the inner `config` object for compatible editors. Put `position` alongside `module`. An optional header at that level overrides `config.header`.

Option | Default | Description
---|---|---
header | Weather Clock | Title above the divider. Use "" to hide it. A top-level MagicMirror header takes precedence over config.header.
latitude | null | Decimal degrees from −90 to 90. Requires longitude.
longitude | null | Decimal degrees from −180 to 180. Requires latitude.
location | Doncaster | Display name and lookup when ID is empty
locationID | 2651123 | Legacy city ID used when coordinates are absent. Set to "" for name lookup
appid | empty | Required API key
dateFormat | dddd, D MMMM | Moment date format
showSeconds | true | Raised seconds
timeFormat | 24 | Choose 12 or 24
maxWidth | 450px | Upper limit for the header and content. Raise this for wider displays.
width | 100% | Panel width. All sizes follow this value and shrink to fit narrower columns.
colorIcon | true | Try local icons before Unicode symbols
showLocation | true | Display location
showFeelsLike | false | Show apparent temperature below reading
updateInterval | 600000 | Milliseconds between requests, minimum 60000

## Notifications

No public notifications are used. WC_FETCH and WC_RESULT are internal messages between the display and node_helper.js. Restart MagicMirror after installing the helper. A rejected key displays “Check API key”. DNS, TLS and timeout errors are reported separately. Check the server logs for [MMM-WeatherClock] messages.

## Development

Run `npm test` for a syntax check and offline tests of location selection, weather requests, scheduled refreshes, stale replies and fallback behaviour. See the [code of conduct](CODE_OF_CONDUCT.md).

## Support

If you find this module useful, please consider buying me a coffee to support its continued development.

All my MagicMirror modules are developed and maintained in my spare time.

[![Buy Me a Coffee](https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png)](https://buymeacoffee.com/touaregwarrior)

For bug reports and suggestions, use [GitHub Issues](https://github.com/TouaregWarrior/MMM-WeatherClock/issues).

## License

Code is licensed under [MIT](LICENSE.md), based on Dennis Rosenbaum’s MMM-Template.

[VClouds Weather Icons](https://www.deviantart.com/vclouds/art/VClouds-Weather-Icons-179152045) © [VClouds](https://www.deviantart.com/vclouds), distributed under [Creative Commons Attribution-NonCommercial-ShareAlike 3.0 Unported](https://creativecommons.org/licenses/by-nc-sa/3.0/).

See the [separate artwork licence](icons/LICENSE.md). Nine PNGs copied unchanged from [MMM-OpenmapWeather](https://github.com/sathyarajv/MMM-OpenmapWeather). Credit VClouds and retain the artwork and licence links when sharing. Share adaptations under the same licence. Commercial use requires separate permission from VClouds. The module's MIT licence excludes this artwork, including its appearance in the preview.

No separate weather module is required. Day and night use the same pictures.

## Changelog

[Release history](CHANGELOG.md)
