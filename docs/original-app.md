# Orion source review

The mobile baseline comes from the root Expo app at upstream revision `c95135f`. The root app is the customer-ordering prototype. The separate `deliver_app/` subtree is an Expo Router starter, and `DeliveryApp/` has no working app checkout at this revision. [Orion source tree](https://github.com/Kailli/orion_robot_react_app/tree/c95135f)

| Area | Original behavior | Phase 1 baseline |
| --- | --- | --- |
| Navigation | App state switches between table selection, menu, cart, chat, and a GPS screen | Table selection opens the menu directly. The header provides table, menu, chat, and cart entry points |
| Menu | Bilingual sample catalog, category filtering, search, and item modal | Preserved the catalog, assets, and browsing flow |
| Cart | Shared React context with local quantities and notes. Checkout showed a success alert | Preserved local cart editing. The cart shows its demo status |
| Chat | Rules selected short scripted responses in the client | Replaced with Orion Mini: a backend endpoint that locally matches user intent, menu category, preference terms, and budget against sample menu data. It does not call an external model. |
| Authentication | Separate example login screens and legacy routes | New FastAPI authentication runs independently of the Expo demo |
| Dependencies | Expo SDK 51, native packages, and server dependencies mixed in the root manifest | Kept Expo SDK 51 and the dependencies imported by the selected screens |

The original repository remains the reference for legacy backend code and alternate app variants. The imported mobile app includes the working customer screen source and its image assets.
