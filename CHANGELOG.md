# Changelog

## [1.0.3] - 2026-12-21

### Fixed

- Corrected invalid package metadata and GitHub issues link.
- Declared and loaded a module-owned Moment dependency.

### Added

- CommonJS package declaration and weekly Dependabot checks.

### Changed

- Documented installation of dependencies and retained Current Weather API endpoint.

## [1.0.2] - 2026-12-12

### Removed

- Removed the weather refresh timestamp and `showUpdateTime` option. The header now displays only the configured title.

## [1.0.1] - 2026-12-12

### Changed

- The header now shows the last successful weather refresh in HH:mm:ss format.

## [1.0.0] - 2026-12-12

Initial release of MMM-WeatherClock for MagicMirror².

### Added

- Compact digital clock with 12-hour and 24-hour formats, optional seconds and a configurable date.
- Current OpenWeather temperature in Celsius, with optional location and feels-like temperature.
- Nine bundled VClouds weather icons.
- Customisable header with the time of the last successful weather refresh.
- Responsive layout with configurable width and maximum width.
- Independent weather refreshes and a “Last known” label if an update fails.
