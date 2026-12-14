# Adding your own MP3s to Mind Gym

Upload in the Firebase console: project `awakened-path-2026` → Storage.
The file name is the title shown in the app. MP3 or M4A.

| List | Folder | File name | Who can play |
|---|---|---|---|
| Mantras | `Playlists/Mantras/` | `Ram Naam Jaap.mp3` | Same as other mantras in the app |
| Guided Meditation by Sim | `Playlists/Guided/` | `Morning Prayer.mp3` | Everyone |
| Meditation Music (paid) | `mp3/Music/` | `playlist - Deep Sleep Flute.mp3` | Music Pass holders and members |

Paid tracks must sit directly in `mp3/Music/` and start with `playlist - `.
Do not make subfolders there: the storage rules would leave them public.
Reload the app to see a new file. To remove a track, delete the file.
