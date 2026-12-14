# Adding your own MP3s to Mind Gym

Admins: open the app, then the Engagement report → **Audio** tab. Drop an MP3
(or a WAV, M4A or video).
An MP3 of up to 15 minutes is uploaded as it is. Other formats are turned into a
128 kbps MP3, and anything over 15 minutes is cut to its first 10, with a
fade-out. Use Chrome or Edge.
You can also play and delete files there. (Needs `storage.rules` deployed.)
The Firebase console (project `awakened-path-2026` → Storage) works too.
The file name is the title shown in the app. MP3 or M4A.

| List | Folder | File name | Who can play |
|---|---|---|---|
| Mantras | `Playlists/Mantras/` | `Ram Naam Jaap.mp3` | Same as other mantras in the app |

| Meditation music | `mp3/Music/` | `playlist - Morning Flute.mp3` | Music Pass holders and members |
Reload the app to see a new file. To remove a track, delete the file.

New files appear in the Mind Gym list and on /meditation-music (signed in, with the pass).
Signed-out visitors do not see them. They are for listening only: no price, no single-track sale.
