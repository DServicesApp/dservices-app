const CACHE_NAME = "dservices-cache-v4";

const JS_FILES = [
  "offline-db", "muhtasarielimu", "watumishi", "wanafunzit",
  "mahudhurio", "fedha1", "biashara", "taaluma",
  "mpangilio", "taarifaelimu", "dokases", "beautysalon",
  "usaidizi", "usaidiziFomu", "usaidiziFedha", "sherehe"
].map(name => `./js/${name}.js`);

const APP_FILES = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  ...JS_FILES
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(
        APP_FILES.map(url => new Request(url, { cache: "reload" }))
      ))
      .then(() => self.skipWaiting())
  );
});