// Builds the pages from the files in the content folder.
// You shouldn't need to touch this to add songs or posts, but you can.
{
  // Makes an HTML element: h("p", {className: "by"}, "hello")
  const h = (tag, props = {}, ...kids) => {
    const el = Object.assign(document.createElement(tag), props);
    el.append(...kids.filter(Boolean));
    return el;
  };
  const $ = (q) => document.querySelector(q);

  const niceDate = (d) => {
    const [y, m, day] = String(d).split("-").map(Number);
    return new Date(y, m - 1, day).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
  };
  const spotifyId = (url) => (String(url).match(/(track|album|playlist)\/([A-Za-z0-9]+)/) || []).slice(1).join("/");
  const youtubeId = (url) => (String(url).match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/) || [])[1];
  const linkOut = (label, url, cls = "btn") => h("a", { href: url, className: cls, target: "_blank", rel: "noopener" }, label);
  const players = !window.noPlayers;

  const videoBox = (url) => {
    const id = youtubeId(url);
    return players && id && h("iframe", {
      className: "video", src: "https://www.youtube-nocookie.com/embed/" + id,
      title: "YouTube video", loading: "lazy", allowFullscreen: true,
      referrerPolicy: "strict-origin-when-cross-origin",
    });
  };
  // If a content file has a typo, say which one.
  const oops = (file) => h("p", { className: "oops" },
    `content/${file} has a typo, so nothing from it can load. Check your last change for a missing comma, quote mark or } bracket.`);

  const has = {
    site: typeof site !== "undefined", songs: typeof songs !== "undefined",
    posts: typeof posts !== "undefined", signs: typeof signs !== "undefined",
  };

  // Footer, on every page
  const foot = $("footer .wrap");
  if (has.site) {
    foot.append(h("span", {}, site.name), ...site.links.map((l) => linkOut(l.label, l.url, "")));
  } else foot.append(oops("site.js"));

  // Home: the two big signs
  if ($("#newest-song") && has.songs && songs[0]) $("#newest-song").textContent = `Newest: ${songs[0].title}`;
  if ($("#newest-post") && has.posts && posts[0]) $("#newest-post").textContent = `Newest: ${posts[0].title}`;

  // Music page
  if ($("#songs")) {
    if (!has.songs) $("#songs").append(oops("songs.js"));
    else $("#songs").append(...songs.map((s) => {
      const id = s.spotify && spotifyId(s.spotify);
      return h("article", { className: "song" },
        h("div", {},
          h("h2", {}, s.title),
          s.by && h("p", { className: "by" }, s.by),
          s.date && h("p", {}, niceDate(s.date)),
          s.note && h("p", { className: "note" }, s.note),
          h("div", { className: "links" },
            s.spotify && linkOut("Play on Spotify", s.spotify),
            s.youtube && linkOut("Watch on YouTube", s.youtube, "btn line"))),
        h("div", { className: "player" },
          players && id && h("iframe", {
            src: "https://open.spotify.com/embed/" + id, height: 352, loading: "lazy",
            title: s.title + " on Spotify", allow: "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture",
          }),
          s.youtube && videoBox(s.youtube),
          s.file && h("audio", { controls: true, src: s.file, preload: "metadata" })));
    }));
    if (has.site) $("#follow").append(...site.links.map((l) => linkOut(l.label, l.url, "btn line")));
  }

  // Detours page
  if ($("#posts")) {
    if (!has.posts) $("#posts").append(oops("posts.js"));
    else $("#posts").append(...posts.map((p) => h("article", { className: "post" },
      p.date ? h("time", { dateTime: p.date }, niceDate(p.date)) : h("span"),
      h("div", {},
        h("h2", {}, p.title),
        p.text && h("p", {}, p.text),
        p.picture && h("img", { src: p.picture, alt: p.alt || "", loading: "lazy" }),
        p.youtube && videoBox(p.youtube),
        p.youtube && !players && h("div", { className: "links" }, linkOut("Watch on YouTube", p.youtube))))));

    const sign = $("#sign"), words = sign.querySelector("strong");
    if (!has.signs) $("#posts").before(oops("signs.js"));
    else {
      const swap = () => {
        const others = signs.filter((s) => s !== words.textContent);
        words.textContent = others[Math.floor(Math.random() * others.length)] || signs[0];
        sign.classList.remove("turn"); void sign.offsetWidth; sign.classList.add("turn");
      };
      $("#new-sign").addEventListener("click", swap);
    }
  }
}
