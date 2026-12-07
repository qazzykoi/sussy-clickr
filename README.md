# sussy-clickr
a sussy clicker for da boiz 💀
Play a website clicker (inspired by nut sim) and get your sus up!
Explore the methods of Crypto, Clicking, and much more!
Have fun, and remember, if you got no sus, get clicking!
Things Added since last commit:
Powerscaling, sports gambling, team managing

Your game saves stay right here in your browser, and old saves get moved along automatically when the save format changes. Clicker and Team Manager saves keep a backup too, just in case. The game checks for updates when you open it, come back to it, and every so often while it's open. When there's a new version, it saves your game and team career before reloading.

There's lots to get into: Mars industries make cargo for customer contracts, and Void companies make and sell games and vehicle batches. The node-based bank has installable adoption modules and capacity upgrades. The $VOID market reacts to liquidity and news, and you can trade tokens. Stock and token charts have price markers, zoom, and history navigation. Team Manager has season objectives too. Get to 0.2Vg SUS and you'll unlock The World of Coderot and its three skill games.

Clicks and passive income give you the full amount. SUS prices and progression goals are one-fifth what they used to be: Earth and Mars unlock at 200M and 200B SUS, and The World of Coderot unlocks at 0.2Vg SUS. Core clicker upgrades, Mars businesses, and seeds still get 1.8× more expensive with each purchase. No tax bills or random fines here. The income boost is always yours, and optional encounters won't take your SUS. The Double-or-Coderot wheel can double your SUS if you win, but a loss empties your wallet and records a bankruptcy. Stock and token trades keep track of your average purchase cost. Hold Enter on the main clicker to keep clicking; Space won't do it.

If your wallet goes from having SUS to zero, that's a bankruptcy (prestige resets don't count). Rack up 100 and you'll unlock the hidden Zero Point world. The Aura Bonus Shop has permanent boosts for click power and passive income, with ranks to work your way through.

### Accounts and leaderboard

Want an account and a spot on the leaderboard? The shared account service uses Node.js built-ins and stores password hashes and leaderboard records in `data/accounts.json`. Run `npm start` and open `http://localhost:3000`. If you deploy it, use a persistent disk and HTTPS. The JSON store is for one server instance, so switch to a transactional database before running more than one. Sessions stay in memory, which means everyone gets signed out when the server restarts.

You can create an account, log in, and check the leaderboard on the separate `account.html` page. Opening `index.html` or `account.html` directly (or using a static-only preview) won't start the account API. Use the Node server above to make an account and sign in.

The leaderboard ranks verified arcade points, not your browser-side SUS balance. You get points when the server validates a six-digit Coderot Cipher challenge, and each account can earn one challenge per minute. The rest of the game's economy and saves stay in your browser.

The existing player-save reset clears saved clicker, market, Team Manager, and old wallet data once in each browser. Account records are stored separately on the server.

Susland is always open for business! There's a seed market with nine crops, ten alchemy ingredients you can mix by hand (including Glowfish from fishing), animated fishing, and a crew RPG with a room map, five crew tasks, investigations, and impostor votes. Every ingredient makes its own brew, and mixing them makes hybrids. Susland shares your main SUS wallet and brings over your old Jupiter activity progress into its new save section.