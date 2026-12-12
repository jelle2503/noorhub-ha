# NoorHub for Home Assistant

![NoorHub](custom_components/noorhub/brand/icon.png)

Bring prayer times, a prayer countdown, the Hijri calendar and optional audio to a shared home display. Choose your mosque or prayer source and the speakers to use. Audio starts disabled. Some modules require an entitlement. The integration does not process payments.

## Installation

Requires Home Assistant 2026.11 or newer and an administrator account. Create a backup first. If you already run NoorHub Pilot, finish any pending update or rollback first. Do not install two copies under the same domain. Migration from Pilot has not yet been verified.

[![Open NoorHub in Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=jelle2503&repository=noorhub-ha&category=integration)

1. Open the link, confirm the repository if prompted, install NoorHub and restart Home Assistant when prompted.
2. [Add the NoorHub integration](https://my.home-assistant.io/redirect/config_flow_start/?domain=noorhub) or go to Settings → Devices & services → Add integration → NoorHub.
3. Open NoorHub in the sidebar. Set your language and prayer source, check the times against your mosque, then select optional speakers. Test at low volume before enabling scheduled audio.

No YAML, separate Manager app or additional updater is required. Use Home Assistant for updates and backups. If NoorHub is missing, verify installation, restart Home Assistant and refresh the browser. To uninstall, remove the integration entry, remove the package in Marketplace and restart.

## Installatie in het Nederlands

Maak eerst een back-up. Open de knop hierboven, bevestig de bron en installeer NoorHub. Herstart Home Assistant als daarom wordt gevraagd. Ga naar **Instellingen → Apparaten & diensten → Integratie toevoegen → NoorHub**. Open daarna **NoorHub** in de zijbalk en kies je taal, moskee en eventueel je speakers. Controleer de tijden en test het geluid op laag volume. Je hebt geen aparte Manager nodig. Gebruik Home Assistant voor updates. Installeer deze versie nog niet over een bestaande pilotinstallatie. De overstap is nog niet getest.

## Data and support

Configuration is stored in Home Assistant. Online prayer sources, media streams, support and other connected features may contact external services. Availability depends on those services and your local devices. Review the [alarm credits](custom_components/noorhub/frontend/alarms/CREDITS.md) and [translation sources](custom_components/noorhub/frontend/ayah/editions.json).

[Report a problem](https://github.com/jelle2503/noorhub-ha/issues) with your Home Assistant and NoorHub versions. Remove tokens, names, private addresses and household details from logs before sharing.
