// Visitor analytics, sent to the same PostHog project as the app. The conversion is a download click.
// Nothing is sent from a local copy of the site, or from a browser that asks not to be tracked.

(() => {
  const local = ["", "localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
  if (local) return;

  // PostHog's loader: queues calls until its script has arrived.
  !function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],u.toString=function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e},u.people.toString=function(){return u.toString(1)+".people (stub)"},o="init capture register register_once unregister identify reset opt_in_capturing opt_out_capturing has_opted_out_capturing get_distinct_id on".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);

  posthog.init("phc_AZabR8yLe8SXhUG7rHFg9yuEsJFKNrjkdWvoGEHFNdMC", {
    api_host: "https://us.i.posthog.com",
    // Visitors are counted, not profiled, as in the app.
    person_profiles: "identified_only",
    capture_pageview: true,
    capture_pageleave: true,
    respect_dnt: true,
    disable_session_recording: true,
  });
  posthog.register({ source: "website" });

  const version = () => document.querySelector(".version")?.textContent.trim() || null;
  // Which part of the page a link sits in: the hero, the nav, or a section by its id.
  const placement = (element) =>
    element.closest(".hero") ? "hero" : element.closest("nav") ? "nav" : element.closest("section[id]")?.id || "page";

  document.addEventListener("click", (event) => {
    const link = event.target.closest?.("a[href]");
    if (!link) return;
    const href = link.getAttribute("href");
    const download = href.match(/downloads\/Powder-(apple-silicon|intel)\.(dmg|zip)$/);
    if (download) {
      // The conversion. Sent at once, since a download can take the page's attention with it.
      posthog.capture(
        "download_clicked",
        { arch: download[1], format: download[2], placement: placement(link), version: version() },
        { send_instantly: true },
      );
    } else if (href === "#download") {
      posthog.capture("download_intent", { placement: placement(link) });
    } else if (href.includes("github.com")) {
      posthog.capture("source_clicked", { placement: placement(link) }, { send_instantly: true });
    } else if (href.endsWith("SHA256SUMS.txt")) {
      posthog.capture("checksums_clicked");
    }
  });

  // How far down the page a visit got: each section is reported once, when it is first properly on screen.
  if ("IntersectionObserver" in window) {
    const seen = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          seen.unobserve(entry.target);
          posthog.capture("section_viewed", { section: entry.target.id });
        }
      },
      { rootMargin: "0px 0px -40% 0px" },
    );
    for (const section of document.querySelectorAll("main section[id]")) seen.observe(section);
  }

  // The commission slider is the one interactive piece: reported once, with where it was left.
  const slider = document.getElementById("volume");
  slider?.addEventListener(
    "change",
    () => posthog.capture("commission_slider_used", { volume: document.getElementById("volume-value")?.textContent }),
    { once: true },
  );
})();
