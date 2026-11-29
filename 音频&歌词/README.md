# 把你自己的歌曲与歌词放在这里 / Put your own song and lyrics here

**[中文](#中文)** | **[English](#english)**

## 中文

这个仓库**不含** Mili《world.execute(me);》的音频，也不含歌词。两样都请自备，放进这个文件夹；git 会忽略这里除了本说明以外的所有文件。

| 文件 | 默认文件名（`config.json → paths`） | 说明 |
| --- | --- | --- |
| 歌曲 | `Mili - world.execute (me) ;.wav` | 文件名不同就改 `config.json → paths.audio`。制作时用的是 44.1 kHz 的 wav；你的版本若开头的空白长度不同，用 `config.json → timing.offset` 整体校正。 |
| 歌词 | `Mili - world.execute (me) ;.lrc` | 任何时间轴的 LRC，或没有时间轴的纯文本都可以；这个文件夹里只有一个 `.lrc` / `.txt` 时，文件名不拘。 |

歌词文件只需要有同样的词、同样的顺序。它自己的时间轴和分行不会被采用：`tools/fill_lyrics.mjs` 会把你的词填进仓库里的时间表（`data/lyric_timing.json`），生成只留在你本机的 `data/lyrics.json`。预览、导出与分镜表都会自动做这一步；想单独看结果：

```bash
npm run lyrics
```

它会告诉你有几行与制作时的歌词完全相同、哪些行被重新分行、你的文件里哪几列不是片中的歌词（署名、翻译）而被略过；如果片中有某几行在你的文件里找不到，它会列出行号与歌曲时间，并停下来。

没有音频文件时预览仍然可以无声播放（页面下方的 `sound` 一行会说明原因）；导出视频则一定需要音频文件。

## English

This repository contains **neither** the audio of Mili's "world.execute(me);" **nor** its lyrics. Bring both yourself and put
them into this folder (its name means "audio & lyrics"); git ignores everything here except this note.

| File | Default name (`config.json → paths`) | Notes |
| --- | --- | --- |
| Song | `Mili - world.execute (me) ;.wav` | If your file has another name, change `config.json → paths.audio`. The film was made with a 44.1 kHz wav; if your version has a different amount of silence at the start, shift everything with `config.json → timing.offset`. |
| Lyrics | `Mili - world.execute (me) ;.lrc` | An LRC with any timing, or plain text without time tags. If this folder holds exactly one `.lrc` / `.txt`, its name does not matter. |

The lyric file only has to carry the same words in the same order. Its own time tags and line breaks are not used:
`tools/fill_lyrics.mjs` puts your words into the timing table of the repository (`data/lyric_timing.json`) and writes
`data/lyrics.json`, which stays on your machine. The preview, the exporter and the storyboard do this by themselves; to see the result on its own:

```bash
npm run lyrics
```

It reports how many lines are identical to the text the film was made with, which lines were re-divided, and which rows of your
file are no line of the film (credits, translations) and were passed over. If lines of the film cannot be found in your file,
it lists their numbers and song times and stops.

Without an audio file the preview still plays, silently (the `sound` line under the picture says why); exporting a video does need the audio.
