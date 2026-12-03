# Writing the command for each lyric line

The command is the frame, the lyric is the picture. A viewer reads the command in half a second, then the lyric
types in big, then the terminal answers. The answer is where the line hits, so spend your effort there.

## Rules of thumb

- **PowerShell shape.** `Verb-Noun -Parameter $variable`. Prefer real cmdlets (`Get-`, `Set-`, `Test-Path`,
  `Compare-Object`, `Stop-Process`, `Remove-Item`, `Wait-Event`, `Start-Sleep`, `Get-Process`, `whoami`,
  `Clear-Host`, `exit`). An invented cmdlet is fine when nothing real fits (`Get-Reason`), as long as it follows
  the Verb-Noun pattern with an approved-sounding verb.
- **Short.** About 30 characters or less, so it types in under a second. Long commands wrap inside the terminal
  (character wrap, like a real console), which is fine once, as a deliberate moment.
- **Literal before clever.** The command should restate what the line is about in code terms; the reply supplies
  the irony. `Test-Path .\us` → `False` lands because the command is plain.
- **One reply per screen at most.** Options: an immediate output (`False`, `pc\someone-else`) shown right after the
  command and before the lyric; or a `susulan` after the lyric: a red error (`Get-Reason : No reasons found.`) or a
  green comment for an ad-lib (`# oh well`). Lines without a reply are fine; not every screen needs a punchline.
  A `susulan` only works when there is a breath before the next line; for lines sung back to back, write the
  reply as an immediate output instead (`$foto -eq $asli` → `False`).
- **The last line changes the terminal itself.** `$Host.UI.RawUI.BackgroundColor = 'Black'` with `gelap: true`
  fades the console to black before the lyric types. Other closers: `Clear-Host` then the last word, or `exit`.
- **Variables carry the characters.** `$me`, `$you`, `$him`, `$us`, `$love` read instantly and color green.

## Error screens: the lyric inside the error

An error screen prints a red PowerShell error dump on Enter, with the lyric on its own line between the error's
lines, highlighted word by word as it is sung. Write the dump the way PowerShell 5.1 prints it, so it reads as
real at a glance:

```
<Cmdlet> : <first part of the error message>
{lirik}
At line:1 char:1
+ <the full command>
+ ~~~~~~~~~~~~~~~~~ (tildes under the command, same length)
    + CategoryInfo          : <Category>: (<target>:<Type>) [<Cmdlet>], <ExceptionType>
    + FullyQualifiedErrorId : <IdInPascalCase>
```

Good fits: a refusal or impossibility in the lyric ("i can't", "i don't wanna", "no reason"), and cmdlets whose real
errors are recognisable (`Stop-Process` → `NoProcessFoundForGivenName`, `Get-Item` → `PathNotFound`,
`Remove-Item` → `UnauthorizedAccess`). Don't put two error screens back to back; the shake and red flash lose
their punch.

## Color roles (`W` in `Baris.tsx`, PSReadLine defaults on the Campbell Powershell scheme)

| Token | Color key | Example |
| --- | --- | --- |
| cmdlet or script | `W.perintah` (yellow) | `Get-Reason`, `.\song.ps1` |
| parameter, operator | `W.parameter` (gray) | ` -Complete `, ` = ` |
| variable | `W.variabel` (green) | `$us`, `$Host.UI.RawUI.BackgroundColor` |
| string | `W.string` (blue) | `'Black'` |
| plain argument | `W.teks` (light gray) | `.\us`, `slow-dance` |
| comment | `W.komentar` (dark green) | `# oh well` |
| error | `W.galat` (red) | `Get-Reason : No reasons found.` |

Put spaces inside the colored pieces (`" -Name "`), since the pieces are joined as is.

## Worked example (the template's default `lagu.ts`)

First chorus of "SLOW DANCING IN THE DARK" (Joji):

| Lyric | Command | Terminal reply |
| --- | --- | --- |
| give me reasons we should be **complete** | `Get-Reason -Complete $us` | error screen: the lyric sits inside `Get-Reason : No reasons found for ...` |
| you should be with him, i **can't compete** | `Compare-Object $me $him` | (none; the comparison is the point) |
| you looked at me like i was **someone else** | `whoami` | `pc\someone-else` before the lyric, `# oh well` after |
| can't you **see?** | `Test-Path .\us` | `False` |
| i don't wanna **slow dance** | `Stop-Process -Name slow-dance` | error screen: inside `Cannot find a process with the name ...` |
| in the **dark** | `$Host.UI.RawUI.BackgroundColor = 'Black'` | the terminal goes black |
| dark (penutup) | | one dim word, blinking cursor, fade out |

## More pairings to adapt

| Feeling in the line | Command idea | Reply idea |
| --- | --- | --- |
| waiting for someone | `Wait-Event -SourceIdentifier $you` | blinking cursor, no output |
| can't let go | `Remove-Item .\memories -Recurse` | red: `Access to the path is denied.` |
| starting over | `Clear-Host` | the screen clears before the lyric |
| they left | `Get-Process -Name you` | red: `Cannot find a process with the name "you".` |
| tired, numb | `Start-Sleep -Seconds 999` | (cursor only) |
| asking if they still care | `Test-Connection $you -Count 1` | red: `Request timed out.` |
| pretending to be fine | `Write-Host "i'm fine"` | `i'm fine` |
| it was never real | `Get-Item .\permaisuri` | error screen: `Cannot find path 'C:\permaisuri' because ...` (`PathNotFound`) |
| they are an illusion | `$kamu \| Get-Member` | `TypeName: System.Mirage` before the lyric |
| not as good as it looks | `$foto -eq $asli` | `False` |
| obsessed, can't stop | `while ($true) { $kamu }` | (none; the endless loop is the point) |
| trusted them and got fooled | `Invoke-WebRequest $kamu` | error screen: `Could not establish trust relationship` (`TrustFailure`) |

Lyrics in a language other than English keep their own words; the code stays English-shaped PowerShell, and the
variables can take the lyric's language (`$kamu`, `$aku`, `$kita`), since they read as names rather than English.
