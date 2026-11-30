/// <reference types="@raycast/api">

/* 🚧 🚧 🚧
 * This file is auto-generated from the extension's manifest.
 * Do not modify manually. Instead, update the `package.json` file.
 * 🚧 🚧 🚧 */

/* eslint-disable @typescript-eslint/ban-types */

type ExtensionPreferences = {
  /** Client ID - Client ID of a dormakaba resivo API client. */
  "clientId": string,
  /** Client Secret - Client secret of a dormakaba resivo API client. */
  "clientSecret": string
}

/** Preferences accessible in all the extension's commands */
declare type Preferences = ExtensionPreferences

declare namespace Preferences {
  /** Preferences accessible in the `unlock-door` command */
  export type UnlockDoor = ExtensionPreferences & {}
  /** Preferences accessible in the `access-log` command */
  export type AccessLog = ExtensionPreferences & {}
}

declare namespace Arguments {
  /** Arguments passed to the `unlock-door` command */
  export type UnlockDoor = {}
  /** Arguments passed to the `access-log` command */
  export type AccessLog = {}
}

