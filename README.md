# node-soundcloud-downloader — Muzykant Team Fork

> ⚡️ This is a **maintained fork** of [node-soundcloud-downloader](https://github.com/zackradisic/node-soundcloud-downloader)
>
> 👤 Originally created and developed by **[Zack Radisic](https://github.com/zackradisic)** — © 2021
>
> 🛠️ Maintained on a best-effort basis by **Muzykant Team (2025-2026)** — https://muzykant.xyz
>
> ✅ **Version 3.0.0 is considered stable.** The project is moving to low-activity, reactive maintenance; it is not archived, but regular releases and response times are not guaranteed.
>
> ⚠️ This fork is provided **AS IS**, **without any warranty**.
> 📄 Licensed under the [MIT License](./LICENSE.md).

![node-soundcloud-downloader](https://socialify.git.ci/zackradisic/node-soundcloud-downloader/image?font=Raleway&language=1&owner=1&stargazers=1&theme=Dark)


[![Zack Radisic](https://img.shields.io/badge/Author-Zack%20Radisic-green)](https://github.com/zackradisic)
[![downloads](https://img.shields.io/npm/dt/soundcloud-downloader)](https://www.npmjs.com/package/soundcloud-downloader)


Download Soundcloud tracks with Node.js

This fork retains the original project information and examples below, with updates where the maintained fork differs from the upstream package.

## Installation

The original upstream package is named `soundcloud-downloader`; the installation command below installs that package, not this fork:

```
npm install soundcloud-downloader
```

The maintained fork's package name is `muzykant-soundcloud-downloader`. It is currently unpublished on npm, so install this repository directly from GitHub:

```sh
npm install github:Muzykant-Team/node-soundcloud-downloader
```

The original author created the library to support a Discord bot project when no suitable package was available.

#### Features
- Extremely fast (interacts directly with the Soundcloud API)
- Download/manipulate audio from Soundcloud (it is returned as a [stream](https://nodejs.org/api/stream.html))
- Get information about [tracks](https://zackradisic.github.io/node-soundcloud-downloader/classes/_index_.scdl.html#getinfo) and [playlists](https://zackradisic.github.io/node-soundcloud-downloader/classes/_index_.scdl.html#getsetinfo)
- [Filter](https://zackradisic.github.io/node-soundcloud-downloader/classes/_index_.scdl.html#filtermedia) and [download](https://zackradisic.github.io/node-soundcloud-downloader/classes/_index_.scdl.html#downloadformat) specific formats
- [Search](https://zackradisic.github.io/node-soundcloud-downloader/classes/_index_.scdl.html#search) and find [related](https://zackradisic.github.io/node-soundcloud-downloader/classes/_index_.scdl.html#related) tracks/playlists/albums/users
- Supports progressive and HTTP Live Streaming (HLS) audio paths
- Returns a Node.js readable stream that can be piped, transformed, or consumed by another library

### Audio formats and stream output

The actual media container depends on the track and the transcoding selected by SoundCloud. A returned stream may contain MP3/MPEG audio, AAC in an MP4 container, Ogg audio, or another format available for that track. Do not assume that every stream is an `.mp3` file solely because it came from SoundCloud. Use `getInfo()` or `downloadFormat()` to inspect or request an available format where supported, and choose the output filename/container accordingly.

#### Table of Contents
- [Installation](#installation)
- [Version 3.0.0](#version-300)
- [Features](#features)
- [Audio formats and stream output](#audio-formats-and-stream-output)
- [API](#api)
- [Examples](#examples)
- [Obtaining a Client ID](#client-id)
- [To do](#to-do)
- [Maintenance Policy](#maintenance-policy)
- [Testing and support](#testing-and-support)

## Version 3.0.0

Version **3.0.0** is the stable baseline for this fork and its currently supported runtime, Node.js **24.18.0 or newer**. The release refreshes the dependency set, applies the dependency security fixes found during release checks, and verifies the current progressive and HLS audio paths, including SoundCloud's AAC-in-MP4 response.

This version marks a change in project expectations: development continues on a best-effort basis, but the project is entering a low-activity, reactive maintenance phase. See [Maintenance Policy](#maintenance-policy).

Security audit results are snapshots from the time of the check. They cannot guarantee that no new advisory will be published later.

## API / [Documentation](https://zackradisic.github.io/node-soundcloud-downloader/classes/_index_.scdl.html)

The original API documentation remains available at the link above. The generated documentation for this fork is also available in [`docs/index.html`](./docs/index.html).

Here are the two most commonly used functions:

### [scdl.download(url, useDirectLink?)](https://zackradisic.github.io/node-soundcloud-downloader/classes/_index_.scdl.html#download)
- Gets audio from the given URL and returns a Promise resolving to a Node.js readable stream. On this fork, the optional second argument controls whether to try SoundCloud's direct download link; it is **not** a Client ID.

### [scdl.getInfo(url)](https://zackradisic.github.io/node-soundcloud-downloader/classes/_index_.scdl.html#getinfo)
- Returns a JSON object containing the track's information and available media transcodings.

Other supported operations include format selection with `downloadFormat()`, playlist information and downloads, search, related content, user information, and likes. See the [API documentation](./docs/index.html) for the full surface.

## Examples
The easiest way to get SoundCloud audio is with `scdl.download(url)`. It returns a Promise containing a Node.js readable stream. This basic example keeps the original stream-and-pipe approach; choose an output extension that matches the actual transcoding.
```javascript
const scdl = require('muzykant-soundcloud-downloader').default
const fs = require('fs')

const SOUNDCLOUD_URL = 'https://soundcloud.com/artist/track'

scdl.download(SOUNDCLOUD_URL)
  .then(stream => stream.pipe(fs.createWriteStream('audio')))
  .catch(error => console.error('Download failed:', error))
```

For applications that need to wait for the output to finish and handle stream errors, Node.js `pipeline()` is recommended:

```javascript
const { createWriteStream } = require('node:fs')
const { pipeline } = require('node:stream/promises')
const scdl = require('muzykant-soundcloud-downloader').default

async function downloadTrack(url, destination) {
  const stream = await scdl.download(url)
  await pipeline(stream, createWriteStream(destination))
}

downloadTrack('https://soundcloud.com/artist/track', 'audio')
  .catch(error => console.error('Download failed:', error))
```

You can do anything you like with the returned stream. The following [Discord.js](https://github.com/discordjs/discord.js/) example is retained from the original README; it uses a legacy voice API, so adapt it to the Discord.js and voice package versions in your application:
```javascript
const client = new Discord.Client()
const url = 'https://soundcloud.com/taliya-jenkins/double-cheese-burger-hold-the'
const clientID = 'asdlkajasd'
const channelID = '123456789'
client.on('ready', () => {
  const channel = client.channels.cache.get(channelID)
  channel.join().then(connection => {
    scdl.download(url, clientID).then(stream => {
      connection.play(stream)
    })
  })
})
```

You can also create a custom instance of the SCDL class with settings configured to your liking:
```javascript
const scdlCreate = require('muzykant-soundcloud-downloader').create
const axios = require('axios').default

const scdl = scdlCreate({
  clientID: 'adasdasd',
  saveClientID: true,
  filePath: './client_id.json',
  axiosInstance: axios.create()
})
```

You can view the code for these examples and find more in the [example folder](https://github.com/Muzykant-Team/node-soundcloud-downloader/tree/main/example).


## Client ID

The library can obtain a SoundCloud Client ID automatically using `soundcloud-key-fetch`. If automatic retrieval stops working, configure a Client ID obtained through an authorized SoundCloud developer workflow:

```javascript
const { create } = require('muzykant-soundcloud-downloader')

const scdl = create({
  clientID: process.env.SOUNDCLOUD_CLIENT_ID
})
```

The `SCDL` instance also supports options such as `saveClientID`, `filePath`, and a custom Axios instance (`axiosInstance`). Do not commit credentials or place a private Client ID in public source code. See [`example/custom-instance.js`](./example/custom-instance.js) for the repository example.

## To-do
If I have the time and there is enough demand, I am interested in implementing the following functionalities:
- Audio format selection ✅
- Ability to use HTTP Live Streaming (HLS) ✅
- Some more integrations with Discord.js like selecting best format for voice channels

If you have any feature requests, suggestions or questions do not hesitate to post them in the issues section

## Maintenance Policy

The Muzykant Team maintains this fork on a **best-effort, low-activity basis**. Version 3.0.0 is intended as a stable baseline, but does not represent a promise of frequent updates or long-term support.

- The project is **not archived or declared dead**. It is entering a dormant, “sleeping” maintenance phase: changes may be made when maintainers have time and a clear reason.
- There is no regular release schedule, guaranteed response time, or commitment to immediately adapt to changes in SoundCloud, Node.js, or dependencies.
- Dependency upgrades and compatibility fixes will be considered as resources allow. Breaking upstream changes may temporarily affect the library.
- Security checks describe the dependency state at the time they are run. Continue to audit the versions installed by your application; new advisories may appear after any release.
- The package is provided **AS IS**, without a warranty or guaranteed emergency-fix commitment.

The original upstream project and this fork may have different maintenance schedules and release histories.

## Testing and support

Run the local build and test suite with:

```sh
pnpm install --frozen-lockfile
pnpm test
pnpm lint
```

The default test suite uses mocked responses and skips live SoundCloud checks. A live download integration check can be run with:

```sh
pnpm run test:integration
```

Live integration tests need network access and depend on SoundCloud's current API, Client ID availability, and the continued availability of the example tracks. A failure in a remote service check may not indicate a local build failure.

## Disclaimer
I do not support piracy and this package is not designed for circumventing the technological measures employed
by SoundCloud preventing unauthorized access to copyrighted works. This package is only for downloading
audio you have access to.
