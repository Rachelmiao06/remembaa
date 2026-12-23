# The iPhone app

The web screens, carried inside an app, with reminders made by the phone itself. No server and no account; records stay on the phone.

## Build it
1. In the project folder: `npm ci`, then `npm run build:ios`. This copies the screens into the app. Run it again after every change to the web app.
2. Open `ios-app/ios/App/App.xcodeproj` in Xcode, choose a phone or simulator, press Run.

For a real iPhone, choose your own team once under the target App → Signing & Capabilities. A free Apple Account works; that copy stops opening after 7 days and needs Run again. If Xcode says the identifier `dev.jidemie.app` is taken, add your own ending to it and keep it: another identifier is another app, with empty records.

## Where things are
| Path | What |
|---|---|
| `build-web.mjs` | Makes the screens for the app from a copy of the project. The normal `npm run build` is not affected. |
| `ios/App/App/Phone/` | Swift: the plan and rules, saving, notifications, and what the screens can ask of the phone |
| `../src/native/` | The web side: makes the plan, takes in the answers, draws the reminder settings |
| `checks/run.sh` | Checks the Swift rules on the Mac, without a phone |
| `checks/seed.mjs` | Puts made-up records into a simulator |

## How records stay right
The web store is the only record. After each change it sends Swift the coming 30 days. A press on a notification is saved in Swift at once and handed to the store when the app opens; each press has an id and counts once. Swift also keeps a copy of the records, and restores it if iOS clears the web storage. Pictures the person took are not in that copy; they are in a backup file.

The reading models and the product list are in the app, so nothing is downloaded.

## Going back
Everything native is on the branch `claude/ios-app`. The web app does not need it: in a browser `src/native` draws nothing.

The steps for a real phone are in `IPHONE-TEST.md`.
