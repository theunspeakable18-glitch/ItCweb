const DAY_MS = 24 * 60 * 60 * 1000;

// the two boxes at the top: sessions in the next 7 days, and the next session
function showStats(upcoming, inAWeek) {
    var thisWeek = upcoming.filter(function (b) { return bookingTime(b) < inAWeek; });
    document.getElementById("statCount").textContent = thisWeek.length;

    if (upcoming.length > 0) {
        var next = upcoming[0];
        document.getElementById("statNext").textContent =
            bookingTime(next).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
        document.getElementById("statNextInfo").textContent =
            formatTime(next.hour) + ", " + gameInfo[next.game].name + ": " + next.skill;
    }
}

function showSchedule(upcoming) {
    var list = document.getElementById("schedList");
    var emptyText = document.getElementById("schedEmpty");

    list.innerHTML = "";
    emptyText.hidden = upcoming.length > 0;

    upcoming.slice(0, 6).forEach(function (b) {
        var game = gameInfo[b.game];

        var link = document.createElement("a");
        link.className = "dash__session";
        link.href = game.page;

        var info = document.createElement("div");
        var title = document.createElement("b");
        var when = document.createElement("small");
        title.textContent = b.skill + " with " + trainerName(b.trainer);
        when.textContent = formatDate(b.date) + " at " + formatTime(b.hour);
        info.appendChild(title);
        info.appendChild(when);

        var tag = document.createElement("span");
        tag.className = "dash__tag";
        tag.textContent = game.name;

        link.appendChild(info);
        link.appendChild(tag);
        list.appendChild(link);
    });
}

function makeTransactionRow(title, info, amount, status, statusClass) {
    var row = document.createElement("div");
    row.className = "dash__txrow";

    var left = document.createElement("div");
    var titleEl = document.createElement("b");
    var infoEl = document.createElement("small");
    titleEl.textContent = title;
    infoEl.textContent = info;
    left.appendChild(titleEl);
    left.appendChild(infoEl);

    var right = document.createElement("div");
    var amountEl = document.createElement("b");
    var statusEl = document.createElement("small");
    right.className = "dash__txright";
    amountEl.textContent = amount;
    statusEl.textContent = status;
    if (statusClass) statusEl.className = statusClass;
    right.appendChild(amountEl);
    right.appendChild(statusEl);

    row.appendChild(left);
    row.appendChild(right);
    return row;
}

function fillTransactions(rows) {
    var txList = document.getElementById("txList");
    var txEmpty = document.getElementById("txEmpty");

    txList.innerHTML = "";
    txEmpty.hidden = rows.length > 0;
    rows.forEach(function (row) { txList.appendChild(row); });
}

// Fallback for when the transactions table does not exist yet: use bookings and today's prices
function showTransactionsFromBookings(all, now) {
    var latest = all.slice().sort(function (a, b) { return bookingTime(b) - bookingTime(a); }).slice(0, 5);

    fillTransactions(latest.map(function (b) {
        var trainer = findTrainer(b.trainer);
        return makeTransactionRow(
            gameInfo[b.game].name + ": " + b.skill + " with " + trainerName(b.trainer),
            formatDate(b.date) + " at " + formatTime(b.hour),
            trainer ? formatPrice(trainer.price) : "",
            bookingTime(b) > now ? "Confirmed" : "Completed"
        );
    }));
}

// Latest 5 transactions, showing the price that was charged at booking time
function showTransactions(all, now) {
    Security.client.from("transactions").select("*").order("created_at", { ascending: false }).limit(5).then(function (result) {
        if (result.error) {
            showTransactionsFromBookings(all, now);
            return;
        }

        fillTransactions(result.data.map(function (t) {
            var game = gameInfo[t.game] ? gameInfo[t.game].name : t.game;
            var status;
            var statusClass = "";

            if (t.status === "cancelled") {
                status = "Cancelled";
                statusClass = "cancelled";
            } else if (t.status === "refunded") {
                status = "Refunded";
            } else {
                status = bookingTime({ date: t.session_date, hour: t.session_hour }) > now ? "Confirmed" : "Completed";
            }

            return makeTransactionRow(
                game + ": " + t.skill + " with " + trainerName(t.trainer_id),
                formatDate(t.session_date) + " at " + formatTime(t.session_hour),
                formatPrice(t.amount),
                status,
                statusClass
            );
        }));
    });
}

function showHome() {
    loadBookings().then(function (all) {
        var now = new Date();
        var inAWeek = new Date(now.getTime() + 7 * DAY_MS);

        all = all.filter(function (b) { return gameInfo[b.game]; });

        var upcoming = all.filter(function (b) { return bookingTime(b) > now; });
        upcoming.sort(function (a, b) { return bookingTime(a) - bookingTime(b); });

        showStats(upcoming, inAWeek);
        showSchedule(upcoming);
        showTransactions(all, now);
    });
}

// Banner text, announcement, footer contact details and banner picture, all editable by the admin
function applySiteSettings() {
    Security.client.from("site_settings").select("key, value").then(function (result) {
        if (!result.data) return;

        var settings = {};
        result.data.forEach(function (row) { settings[row.key] = row.value; });

        function fill(id, text) {
            var box = document.getElementById(id);
            if (box && text) box.textContent = text;
        }

        fill("bannerText", settings.home_banner);
        fill("footEmail", settings.contact_email);
        fill("footAddress", settings.contact_address);
        fill("footPhone", settings.contact_phone);

        var notice = document.getElementById("notice");
        if (notice && settings.announcement) {
            notice.textContent = settings.announcement;
            notice.hidden = false;
        }

        // only trust a picture stored in our own Supabase project
        var image = document.getElementById("bannerImage");
        if (image && settings.home_image && typeof SUPABASE_URL !== "undefined" &&
            settings.home_image.indexOf(SUPABASE_URL) === 0) {
            image.src = settings.home_image;
        }
    });
}

// The Admin menu link is only added for admins
function showAdminLink() {
    Security.client.rpc("is_admin").then(function (result) {
        var menu = document.querySelector(".navbar__menu");
        if (result.data !== true || !menu) return;

        var item = document.createElement("li");
        var link = document.createElement("a");
        item.className = "navbar__item";
        link.href = "admin.html";
        link.className = "navbar__links";
        link.textContent = "Admin";
        item.appendChild(link);
        menu.appendChild(item);
    });
}

// Game cards: looping video if the game has one, else its picture, else a plain colored card
function makePoster(game) {
    var poster = document.createElement("div");
    poster.className = "dash__poster";

    if (game.image) {
        poster.style.backgroundImage = "url(" + JSON.stringify(game.image) + ")";
        poster.classList.add("dash__poster--image");
    } else {
        poster.style.backgroundColor = game.color;
        poster.textContent = game.name;
    }
    return poster;
}

// Videos load the first time they are played
function startVideo(video) {
    if (!video.dataset.started) {
        var source = video.querySelector("source");
        source.src = video.dataset.src;
        video.dataset.started = "yes";
        video.load();
    }

    var playing = video.play();
    if (playing && playing.catch) playing.catch(function () {});
}

function showGameCards() {
    var grid = document.getElementById("gameGrid");
    if (!grid) return;

    var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Play a video only while its card is on screen, so the page stays smooth
    var watcher = null;
    if ("IntersectionObserver" in window) {
        watcher = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) startVideo(entry.target);
                else entry.target.pause();
            });
        }, { threshold: 0.25 });
    }

    GAMES.forEach(function (game) {
        var card = document.createElement("a");
        var video = null;

        card.className = "dash__game dash__card";
        card.href = game.page;

        if (game.video && !reduceMotion) {
            var source = document.createElement("source");
            video = document.createElement("video");

            video.className = "dash__video";
            video.muted = true;
            video.loop = true;
            video.preload = "none";
            video.setAttribute("playsinline", "");
            video.dataset.src = game.video;
            if (game.image) video.poster = game.image;
            source.type = "video/mp4";

            source.addEventListener("error", function () {
                console.warn("Could not load the video " + game.video + ". Showing the picture or colored card instead.");
                if (video.parentNode === card) card.replaceChild(makePoster(game), video);
            });

            video.appendChild(source);
            card.appendChild(video);
        } else {
            card.appendChild(makePoster(game));
        }

        var body = document.createElement("div");
        var title = document.createElement("b");
        var skills = document.createElement("small");
        body.className = "dash__game-body";
        title.textContent = game.name;
        skills.textContent = game.skills.map(function (skill) { return skill.name; }).join(", ");
        body.appendChild(title);
        body.appendChild(skills);
        card.appendChild(body);

        grid.appendChild(card);

        if (video) {
            if (watcher) watcher.observe(video);
            else startVideo(video);
        }
    });
}

ready.then(showHome);
ready.then(applySiteSettings);
ready.then(showAdminLink);
showGameCards();
