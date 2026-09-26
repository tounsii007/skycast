# Der Kantenproxy = das OFFIZIELLE nginx-Image plus zwei brotli-Module, nichts weiter.
#
# WARUM ueberhaupt: brotli spart gegenueber dem bisherigen gzip (Stufe 5) auf echten
# Nutzlasten gemessen am 26.09.2026 -21 % bei HTML (94 -> 74 KB je Ortsseite) und -15 %
# beim groessten JS-Chunk (421 -> 357 KB). `gzip_comp_level 6` haette 1-2 % gebracht.
# Bei ~1,35 Mio. Anfragen am Tag ist das der groesste Hebel, der KEINE Zeile Anwendungscode
# anfasst. Zusaetzlich liefert ein Client, der NUR `br` anbietet, bisher unkomprimiert:
# 638 KB HTML statt 92 KB, 1.206 KB statt 416 KB beim Chunk.
#
# WARUM SO: die Laufzeitstufe bleibt das per DIGEST gepinnte offizielle Image - dieselbe
# Zeile, die vorher direkt in docker-compose.yml stand, samt ihrer Begruendung (die 2026er
# map/regex-Speicherfixes, und ein Digest verhindert das Umhaengen eines Tags in der
# Registry). Aus der Baustufe kommen NUR die beiden .so-Dateien. Es wird also kein fremdes
# Image eingefuehrt und kein nginx selbst gebaut, das dann Dienst tut.
#
# WARUM DAS LAEDT: das offizielle Image ist mit `--with-compat` konfiguriert (am laufenden
# Container nachgesehen: nginx -V zeigt --with-compat, --modules-path=/usr/lib/nginx/modules).
# Ein dynamisches Modul, das gegen die GLEICHE nginx-Fassung mit `--with-compat` gebaut
# wurde, ist damit ladbar. Die Fassung steht deshalb genau einmal hier und muss beim
# Anheben des Basis-Images MITwandern - laedt das Modul nicht, startet nginx nicht.

ARG NGINX_VERSION=1.30.4

# ── Baustufe ────────────────────────────────────────────────────────────────────────
FROM alpine:3.22 AS build
ARG NGINX_VERSION
# Auf den Commit gepinnt (aufgeloest am 26.09.2026), nicht auf einen Zweig: ein `main`,
# das sich unter dem Build wegbewegt, waere ein nicht reproduzierbarer Proxy.
ARG NGX_BROTLI_REF=a71f9312c2deb28875acc7bacfdd5695a111aa53

# pcre2/zlib/openssl, weil ./configure sie prueft, auch wenn hier nur Module entstehen.
#
# KEIN brotli-dev/brotli-static: der erste Versuch am 26.09.2026 setzte darauf, dass
# ngx_brotli die Systembibliothek nimmt. Tut es nicht - `./configure` bricht ab mit
# „Brotli library is missing from the /src/ngx_brotli/deps/brotli/c directory". Diese
# Fassung uebersetzt die Brotli-Quellen aus ihrem Submodul mit, also muss das Submodul da
# sein (siehe git-Schritt unten) und die Alpine-Pakete helfen nicht.
RUN apk add --no-cache \
      build-base cmake git curl linux-headers \
      pcre2-dev zlib-dev openssl-dev

WORKDIR /src
RUN curl -fsSL "https://nginx.org/download/nginx-${NGINX_VERSION}.tar.gz" -o nginx.tar.gz \
 && tar xzf nginx.tar.gz \
 && rm nginx.tar.gz

RUN git init ngx_brotli \
 && cd ngx_brotli \
 && git remote add origin https://github.com/google/ngx_brotli \
 && git fetch --depth 1 origin "${NGX_BROTLI_REF}" \
 && git checkout FETCH_HEAD \
 && test "$(git rev-parse HEAD)" = "${NGX_BROTLI_REF}" \
 && git submodule update --init --recursive --depth 1 \
 && test -f deps/brotli/c/include/brotli/encode.h

# Brotli selbst zuerst, STATISCH und positionsunabhaengig. Der zweite Versuch am
# 26.09.2026 scheiterte hier: configure lief durch, das Uebersetzen auch, und erst der
# Linker brach ab („cannot find -lbrotlienc"). ngx_brotli linkt gegen
# `deps/brotli/c/../out`, erwartet dort also eine fertige Bibliothek - das Submodul allein
# genuegt nicht. Statisch, damit die Laufzeitstufe (das unveraenderte offizielle Image)
# keine brotli-Bibliothek braucht; -fPIC, weil das Ergebnis in ein .so wandert.
WORKDIR /src/ngx_brotli/deps/brotli/out
RUN cmake -DCMAKE_BUILD_TYPE=Release \
          -DBUILD_SHARED_LIBS=OFF \
          -DCMAKE_POSITION_INDEPENDENT_CODE=ON \
          .. \
 && make -j"$(nproc)" brotlienc brotlidec brotlicommon \
 && ls -l libbrotlienc.a libbrotlicommon.a

# `make modules` baut NUR die Module, nicht nginx selbst. Die configure-Zeile braucht
# ausser --with-compat nichts von den Argumenten des Basis-Images: --with-compat ist genau
# die Zusage, dass die Modulsignatur unabhaengig von den uebrigen Argumenten passt.
WORKDIR /src/nginx-${NGINX_VERSION}
RUN ./configure --with-compat --add-dynamic-module=/src/ngx_brotli \
 && make -j"$(nproc)" modules \
 && ls -l objs/ngx_http_brotli_filter_module.so objs/ngx_http_brotli_static_module.so

# ── Laufzeitstufe: das gepinnte offizielle Image, unveraendert ───────────────────────
# SECURITY: 1.30.4 contains the required 2026 `map`/regex memory-safety fixes;
# the immutable multi-arch digest also prevents registry tag retargeting.
FROM nginx:1.30.4-alpine@sha256:97d490c12ba55b4946b01546d1c3ed324e8d41ab1c9fcb2a616aa470620e5b46
ARG NGINX_VERSION
COPY --from=build /src/nginx-${NGINX_VERSION}/objs/ngx_http_brotli_filter_module.so /usr/lib/nginx/modules/
COPY --from=build /src/nginx-${NGINX_VERSION}/objs/ngx_http_brotli_static_module.so /usr/lib/nginx/modules/

# Beweist beim BAUEN, dass die Module in dieses Basis-Image laden - ein Fehler faellt damit
# hier auf und nicht erst, wenn der laufende Proxy ersetzt wird und die Seite offline geht.
# Eigene Minimalkonfiguration, weil die echte nginx.conf hier nicht eingebunden ist.
RUN printf '%s\n' \
      'load_module modules/ngx_http_brotli_filter_module.so;' \
      'load_module modules/ngx_http_brotli_static_module.so;' \
      'events {}' \
      'http { brotli on; brotli_comp_level 5; brotli_types text/plain; server { listen 8081; } }' \
      > /tmp/probe.conf \
 && nginx -t -c /tmp/probe.conf \
 && rm /tmp/probe.conf
