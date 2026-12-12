# MMM-WeatherClock

A compact clock and current temperature display for [MagicMirror²](https://magicmirror.builders/) by TouaregWarrior.

## Example

![Browser preview using sample Doncaster data and bundled artwork](MMM-WeatherClock.png)

## Features

Choose a 12 or 24-hour clock, optional seconds and a custom date format. The weather panel shows the current temperature in Celsius with an optional feels-like reading and bundled weather icons.

The standard MagicMirror header displays the last successful weather refresh in brackets. The clock updates every second. Weather refreshes independently. Failed refreshes show “Last known” beside the date until a fresh reading arrives.

## Requirements

MagicMirror², internet access and an [OpenWeather](https://openweathermap.org/) current weather API key. The key is visible to clients that can access your mirror. Keep your configuration private.

## Installation

Extract MMM-WeatherClock into ~/MagicMirror/modules/. No npm install needed. Keep the bundled icons folder beside the JavaScript file. Disable the old weather and clock entries.

To install from GitHub, run

```sh
cd ~/MagicMirror/modules
git clone https://github.com/TouaregWarrior/MMM-WeatherClock.git
```

## Updating

Replace the module folder for ZIP installs. For Git installs run

```sh
cd ~/MagicMirror/modules/MMM-WeatherClock
git pull
```

Restart MagicMirror after installation or updates. For PM2 use `pm2 restart MagicMirror` if that is your process name.

## Configuration
 
Use `width: "100%"` to follow your column and `maxWidth: "450px"` to cap the size. The two rows can shrink independently for longer dates or wider readings.

Add the Doncaster example to `config/config.js` and replace `YOUR_API_KEY`. Keep your other module entries. For another city, change both `location` and `locationID`, or set `locationID: ""` to look up the city by name.

```js
modules: [
  {
    module: "MMM-WeatherClock",
    position: "top_left",
    config: { appid: "YOUR_API_KEY" }
  }
]
```

Full example

```js
{
  module: "MMM-WeatherClock",
  position: "top_left",
  config: {
    header: "Weather Clock",
    showUpdateTime: true,
    location: "Doncaster",
    locationID: "2651123",
    appid: "YOUR_API_KEY",
    dateFormat: "dddd, D MMMM",
    showSeconds: true,
    timeFormat: 24,
    width: "100%",
    maxWidth: "450px",
    colorIcon: true,
    showLocation: true,
    showFeelsLike: false,
    updateInterval: 600000
  }
}
```

## Configuration Options

Option | Default | Purpose
---|---|---
header | Weather Clock | Title above the divider. Use "" to hide it. A top-level MagicMirror header takes precedence over config.header.
showUpdateTime | true | Append local weather refresh time in brackets. Set false for the title alone.
location | Doncaster | Display name and lookup when ID is empty
locationID | 2651123 | OpenWeather city ID, takes priority over name. Set to "" for name lookup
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

## Development

Run `npm test` for a syntax check. See the [code of conduct](CODE_OF_CONDUCT.md).

## Support Development

If you find this module useful, please consider buying me a coffee to support its continued development.

All my MagicMirror modules are developed and maintained in my spare time. Your support is greatly appreciated.

[![Buy Me a Coffee](https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png)](https://buymeacoffee.com/touaregwarrior)

## License

[MIT](LICENSE.md), based on Dennis Rosenbaum’s MMM-Template.

[VClouds Weather Icons](https://www.deviantart.com/vclouds/art/VClouds-Weather-Icons-179152045) © [VClouds](https://www.deviantart.com/vclouds), distributed under [Creative Commons Attribution-NonCommercial-ShareAlike 3.0 Unported](https://creativecommons.org/licenses/by-nc-sa/3.0/).

Nine PNGs copied unchanged from [MMM-OpenmapWeather](https://github.com/sathyarajv/MMM-OpenmapWeather). Credit VClouds and retain the artwork and licence links when sharing. Share adaptations under the same licence. Commercial use requires separate permission from VClouds. The module's MIT licence excludes this artwork, including its appearance in the preview.

No separate weather module is required. Day and night use the same pictures.

## Changelog

[Release history](CHANGELOG.md)
