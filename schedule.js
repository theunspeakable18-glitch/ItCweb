// schedule.js - home page: schedule, stats and transactions
// Everything comes from your bookings. booking.js loads them from Supabase.

// every game, built from games.js
var gameInfo = {};
GAMES.forEach(function (game) {
    gameInfo[game.key] = { name: game.name, page: game.page };
});

// the date and time a booking starts
function bookingTime(b) {
    var parts = b.date.split("-").map(Number);
    return new Date(parts[0], parts[1] - 1, parts[2], b.hour);
}

// find a trainer from the trainer id
function findTrainer(id) {
    var all = Object.values(TRAINERS).flatMap(function (game) { return Object.values(game); }).flat();
    return all.find(function (t) { return t.id === id; });
}

function trainerLabel(id) {
    var found = findTrainer(id);
    return found ? found.name : "Trainer";
}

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

// the schedule panel: each session is a link to its game page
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
        title.textContent = b.skill + " with " + trainerLabel(b.trainer);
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

// the transactions card, drawn from the old way (your bookings and today's prices)
// This is only used if the transactions table does not exist yet.
function showTransactionsFromBookings(all, now) {
    var txList = document.getElementById("txList");
    var txEmpty = document.getElementById("txEmpty");

    var latest = all.slice().sort(function (a, b) { return bookingTime(b) - bookingTime(a); }).slice(0, 5);

    txList.innerHTML = "";
    txEmpty.hidden = latest.length > 0;

    latest.forEach(function (b) {
        var row = document.createElement("div");
        row.className = "dash__txrow";

        var left = document.createElement("div");
        var title = document.createElement("b");
        var info = document.createElement("small");
        title.textContent = gameInfo[b.game].name + ": " + b.skill + " with " + trainerLabel(b.trainer);
        info.textContent = formatDate(b.date) + " at " + formatTime(b.hour);
        left.appendChild(title);
        left.appendChild(info);

        // right: the coach's price and the status
        var trainer = findTrainer(b.trainer);
        var right = document.createElement("div");
        var amount = document.createElement("b");
        var status = document.createElement("small");
        right.className = "dash__txright";
        amount.textContent = trainer ? formatPrice(trainer.price) : "";
        status.textContent = bookingTime(b) > now ? "Confirmed" : "Completed";
        right.appendChild(amount);
        right.appendChild(status);

        row.appendChild(left);
        row.appendChild(right);
        txList.appendChild(row);
    });
}

// the transactions card: your latest transactions, with the price you were charged
function showTransactions(all, now) {
    Security.client.from("transactions").select("*").order("created_at", { ascending: false }).limit(5).then(function (result) {
        if (result.error) {
            showTransactionsFromBookings(all, now);
            return;
        }

        var txList = document.getElementById("txList");
        var txEmpty = document.getElementById("txEmpty");

        txList.innerHTML = "";
        txEmpty.hidden = result.data.length > 0;

        result.data.forEach(function (t) {
            var row = document.createElement("div");
            row.className = "dash__txrow";

            var left = document.createElement("div");
            var title = document.createElement("b");
            var info = document.createElement("small");
            title.textContent = (gameInfo[t.game] ? gameInfo[t.game].name : t.game) + ": " + t.skill + " with " + trainerLabel(t.trainer_id);
            info.textContent = formatDate(t.session_date) + " at " + formatTime(t.session_hour);
            left.appendChild(title);
            left.appendChild(info);

            var right = document.createElement("div");
            var amount = document.createElement("b");
            var status = document.createElement("small");
            right.className = "dash__txright";
            amount.textContent = formatPrice(t.amount);

            if (t.status === "cancelled") {
                status.textContent = "Cancelled";
                status.className = "cancelled";
            } else if (t.status === "refunded") {
                status.textContent = "Refunded";
            } else {
                var parts = t.session_date.split("-").map(Number);
                var start = new Date(parts[0], parts[1] - 1, parts[2], t.session_hour);
                status.textContent = start > now ? "Confirmed" : "Completed";
            }

            right.appendChild(amount);
            right.appendChild(status);
            row.appendChild(left);
            row.appendChild(right);
            txList.appendChild(row);
        });
    });
}

// load your bookings, then fill in the page
function showHome() {
    loadBookings().then(function (all) {
        var now = new Date();
        var inAWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

        // only bookings for our three games
        all = all.filter(function (b) { return gameInfo[b.game]; });

        var upcoming = all.filter(function (b) { return bookingTime(b) > now; });
        upcoming.sort(function (a, b) { return bookingTime(a) - bookingTime(b); });

        showStats(upcoming, inAWeek);
        showSchedule(upcoming);
        showTransactions(all, now);
    });
}

ready.then(showHome);

// the site settings (editable by the admin) and the Admin link (only shown to admins)
function showAdminThings() {
    // text, announcement, contact details and picture that the admin set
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

        // only use a picture that is stored in our own Supabase project
        var image = document.getElementById("bannerImage");
        if (image && settings.home_image && typeof SUPABASE_URL !== "undefined" &&
            settings.home_image.indexOf(SUPABASE_URL) === 0) {
            image.src = settings.home_image;
        }
    });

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

ready.then(showAdminThings);

// the game cards (built from games.js, so a new game shows up by itself)
// A card shows a looping video if the game has one, otherwise its picture, otherwise a plain colored card.

// the picture or colored block used when there is no video (or the video file is missing)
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

// plays a video, and loads it the first time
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

    // People who asked their device for less motion get the picture or colored card, not moving videos
    var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // A video only loads when its card is on screen, plays while it is visible and pauses when you
    // scroll away. This keeps the page smooth, because only a few videos play at the same time.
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

            // the video file is missing or broken: show the picture or the colored card instead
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

showGameCards();
