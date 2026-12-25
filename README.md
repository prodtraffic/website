# prod. traffic: the website

Lives at **rph4.us** (once the setup at the bottom is done).

This whole website is yours. Every file is here, and nothing is locked.

To see it on a computer, double-click `index.html`.

## Change stuff

| I want to... | Open this file |
|---|---|
| Add a song | `content/songs.js` |
| Post something | `content/posts.js` |
| Write a new road sign | `content/signs.js` |
| Change my links | `content/site.js` |
| Change the colors | `style.css` (the list at the very top) |
| Change the beat, horn notes or cars | `js/jam.js` (the section at the top) |
| Change the big picture | swap `pictures/alley-wide.jpg` (computers, about 1600 x 900) and `pictures/alley-tall.jpg` (phones, about 860 x 1290). Keep the same file names |
| Change words on a page | `index.html`, `music.html` or `detours.html` |

Pictures go in `pictures`. MP3s go in `music`.

Once the site is on GitHub: open the file there, click the pencil, make the
change, then click **Commit changes**. It shows up on the site a minute or two later.

If songs or posts vanish after a change, it's almost always a missing comma or
quote mark. The page tells you which file. GitHub keeps every old version
(click **History** on the file), so you can't break anything for good.

For bigger ideas, give the file to an AI like Claude and say what you want.

Before you post: this is a public website. Skip your full name, school, address,
phone number, and photos of friends who haven't said yes.

---

## Putting it online (parent section, one time only)

You need a free GitHub account and the GoDaddy login. In these steps,
`USERNAME` is the GitHub username.

**1. Upload the site**
1. On github.com, make a new **public** repository named `website`.
2. Choose **uploading an existing file**. Open this folder, select everything
   inside it, and drag it all in. (`index.html` must be at the top level, not in a folder.)
3. Click **Commit changes**.
4. Go to **Settings > Pages**. Under Branch, pick `main` and `/ (root)`, then **Save**.
5. After a few minutes the site is live at `https://USERNAME.github.io/website/`.

**2. Tell GitHub about the domain (do this before GoDaddy)**

On the same Pages screen, type `rph4.us` under **Custom domain** and click **Save**.

**3. Point GoDaddy at GitHub**

In GoDaddy, open the domain, then **DNS**.
1. Delete the existing `A` record named `@` (GoDaddy's "Parked" page). Remove any domain forwarding too.
2. Add four `A` records, all named `@`, with these values:
   - `185.199.108.153`
   - `185.199.109.153`
   - `185.199.110.153`
   - `185.199.111.153`
3. Edit the `CNAME` record named `www` so its value is `USERNAME.github.io` (add it if it's missing).
4. Leave every other record alone.

**4. Turn on the padlock**

DNS changes can take up to 24 hours. When GitHub's Pages screen
shows the domain check passed, tick **Enforce HTTPS**.
