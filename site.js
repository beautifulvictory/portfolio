"use strict";

if (typeof portfolio !== "undefined") {
  const { profile, stories } = portfolio;
  const byId = (id) => document.getElementById(id);
  const element = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  };
  const visible = stories.filter((story) => story.visible !== false);
  const topics = ["All", ...new Set(visible.map((story) => story.topic))];
  let topic = "All";

  if (profile.name) {
    byId("brand-name").textContent = profile.name;
    byId("about-title").textContent = `About ${profile.name}`;
    document.title = `${profile.name} | Enterprise Marketing Portfolio`;
  }
  if (profile.role) {
    byId("about-role").textContent = profile.role;
    byId("about-role").hidden = false;
  }
  if (profile.bio) byId("bio").textContent = profile.bio;
  if (/^(https:\/\/|mailto:)/i.test(profile.contact)) {
    byId("contact").href = profile.contact;
    byId("contact").hidden = false;
  }

  function card(story, featured = false) {
    const article = element("article", featured ? "card featured" : "card");
    const topLine = element("div", "card-top");
    topLine.append(element("span", "tag", story.topic));
    if (story.metric) topLine.append(element("span", "metric", story.metric));
    article.append(topLine, element(featured ? "h3" : "h4", "card-title", story.name), element("p", "", story.summary));
    const links = element("div", "card-links");
    for (const [url, label] of [[story.url, "Read published story"], [story.videoUrl, "Watch video"]]) {
      if (!url) continue;
      const link = element("a", "", `${label} ↗`);
      link.href = url;
      link.setAttribute("aria-label", `${label}: ${story.name}`);
      links.append(link);
    }
    if (links.childElementCount) {
      article.append(links);
    } else {
      console.error(`Missing publication link for ${story.name}`);
      article.append(element("p", "", "Publication link unavailable."));
    }
    return article;
  }

  const fold = (value) => value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
  function render() {
    const terms = fold(byId("search").value.trim()).split(/\s+/).filter(Boolean);
    const matches = visible.filter((story) => {
      const text = fold([story.name, story.topic, story.summary, story.metric].join(" "));
      return (topic === "All" || topic === story.topic) && terms.every((term) => text.includes(term));
    });
    byId("result-count").textContent = `${matches.length} of ${visible.length} ${visible.length === 1 ? "story" : "stories"}`;
    byId("stories").replaceChildren(...(matches.length
      ? matches.map((story) => card(story))
      : [element("p", "empty", visible.length ? "No stories match. Try another topic or search term." : "No published stories are on display.")]));
  }

  for (const label of topics) {
    const button = element("button", "", label);
    button.type = "button";
    button.setAttribute("aria-pressed", String(label === topic));
    button.addEventListener("click", () => {
      topic = label;
      for (const item of byId("filters").children) item.setAttribute("aria-pressed", String(item === button));
      render();
    });
    byId("filters").append(button);
  }
  byId("featured").replaceChildren(...visible.filter((story) => story.featured).map((story) => card(story, true)));
  byId("search").addEventListener("input", render);
  byId("controls").hidden = !visible.length;
  render();
}
