# Popeye Cube

E. C. Segar, Thimble Theatre (1929). Only the US public-domain early comic-strip sailor is used. Original logo, enemies and levels. Trademark rights and copyright outside the US may vary. No endorsement implied.
An independent tribute to classic isometric cube-hopping arcade games; no code, artwork, sound or names from any other game are used.

Phaser 4.2.1 (MIT, lib/LICENSE.md). Lilita One from Google Fonts (assets/OFL.txt).
Platform modules and translation system adapted from JawkGames/popeyetank.

## Artwork
assets/src (hero, items) and assets/sprites/scene.webp were generated with OpenAI image generation for this game. tools/sprites.py packs them into assets/sprites.

## Audio (assets/audio, .ogg + .mp3)
Effects from Wyzowl SFX Kit (https://github.com/wyzowl/sfx-kit), CC0 1.0, via JawkGames/popeyetank and JawkGames/popeyedigdog.

|File|Source|Use|
|---|---|---|
| pump | pops/pop-large-in | hop |
| gem | money/money-coin-drop | cube color |
| pickup | notifications/notification-success-sparkle | spinach |
| treat | notifications/notification-success-ding-ding | seagull caught |
| warp | bounce-spin-zoom/move-zoom-in | life buoy ride |
| die | notifications/notification-failure-fall | lose a life |
| crash | impacts/impact-heavy-hard | barrel breaks / cube reverts |
| squash | impacts/impact-medium-firm | hit |
| wobble | notifications/notification-failure-wobble | pirate falls |
| clear | notifications/notification-success-fanfare | stage clear |
| gameover | notifications/notification-failure-low | game over |
| life | notifications/notification-success-flourish | extra life |
| click | interface/click-button-medium | buttons |
| victory | celebration/celebration-fireworks | (spare) |

Music: Harbor Run (harbor) — original instrumental made for Popeye Tank, CC0 1.0.
