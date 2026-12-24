# 🎄 Christmas Party 圣诞派对

A party game for one TV and everyone's phones. Plug a laptop into the TV, guests scan the code, pick a character and play. Nothing to install on the phones, and scores carry on all night.

一台电视，加上每个人的手机，就能一起玩。电脑接上电视，客人扫码、选角色，马上开始。手机不用装任何东西，分数整晚累计。

There are two ways to run your own. 有两种方法，选一种就好。

## 1. On your laptop 用自己的电脑 (no account needed 不用注册)

1. **[Download the game 下载](../../archive/refs/heads/main.zip)**
2. Unzip it: right-click the file and choose **Extract All**. 先解压缩。
3. Open **Start Party (Windows)** or **Start Party (Mac)**. The first time, it downloads one extra piece (50 to 90 MB), so do this before the party. 双击打开，第一次会下载一些东西，请在派对前先试一次。
4. The game opens in your browser. Put it on the TV, press F11 for full screen, and let everyone scan the code. 接上电视，大家扫码就可以玩。

Phones must be on **the same Wi-Fi** as the laptop. 手机和电脑要连同一个 Wi-Fi。

**If your computer asks 如果电脑弹出提示**

- *"Windows protected your PC"*: click **More info**, then **Run anyway**. Windows shows this for files it hasn't seen before.
- *Windows Firewall asks about Node.js*: tick **both boxes** and click **Allow**, or phones can't connect. 两个都要打勾，不然手机连不上。
- *Mac says it can't be opened*: open **System Settings → Privacy & Security**, scroll down and click **Open Anyway**.

**Phones can't open the page?** Check they are on the same Wi-Fi and not on mobile data. Guest, hotel and office Wi-Fi often stop devices from seeing each other. Use a phone hotspot for everyone, or the online way below.

## 2. Online 放上网 (free 免费)

Gives you your own web address that works from any phone, on any Wi-Fi or mobile data. You need a free [GitHub](https://github.com/signup) account and a free [Cloudflare](https://dash.cloudflare.com/sign-up) account.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/DaLink-hwls/christmas-party)

1. Click the button, sign in, and connect GitHub when it asks.
2. Leave everything as it is and click **Deploy**. If it asks you to choose a `workers.dev` name, pick any name you like; it becomes part of your web address.
3. After a few minutes, open the address it gives you on the laptop that is plugged into the TV.

## On the night 派对当天

- The first person to scan the code is the host, and can choose and change games from their phone. 第一个扫码的人就是主持人。
- For a break, just leave it. Open the game again on the same laptop to carry on with the same scores. 休息后再打开，分数还在。
- Guests without a phone can still play: the host adds them by name.

## Changing the games 自己改游戏

The host can add questions, change timing and hide games from their phone, with no code. To change them for good, edit `data/games.json`, then run `npm install` and `npm run games`.

<details><summary>How it is put together</summary>

- `src/` is the game itself. It runs on Cloudflare Workers with one Durable Object per party.
- `public/` is what the TV and phones show. `data/` holds the games and characters.
- `laptop/server.js` runs the same game on a laptop. `laptop/party.mjs` is built from it and `src/` by `npm run laptop`, so run that after changing either.
- Laptop parties are saved in `party-data/`. Delete that folder to erase them.
- `npm run dev` runs the online version on your computer; `node test/bots.mjs` plays it with 20 pretend phones.

Fonts: Fredoka and Lilita One, under the SIL Open Font License (see `licenses/`).
</details>
