// admin.js - admin page: overview, bookings, users, coaches and site settings
// Only accounts with role = 'admin' can use these tools.
// This page also sends everyone else back to the home page, but that is only to be tidy.
// The database rules and admin functions (admin-setup.sql and admin-setup-2.sql) do the real protecting.

var DEFAULT_BANNER = "Pick a game, choose a skill and book a session with a trainer.";
var DEFAULT_IMAGE = "images/pic.svg";
var IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp"];

// the text boxes in the Site tab: setting name -> box id
var textFields = {
    announcement: "announcementInput",
    home_banner: "bannerInput",
    contact_email: "emailInput",
    contact_phone: "phoneInput",
    contact_address: "addressInput"
};

var allBookings = [];
var allUsers = [];
var myId = "";
var coachInputs = [];   // one { id, price, active } for every coach

// ---------- small helpers ----------
function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
}

function bookingTime(b) {
    var parts = b.date.split("-").map(Number);
    return new Date(parts[0], parts[1] - 1, parts[2], b.hour);
}

function findTrainer(id) {
    var all = Object.values(TRAINERS).flatMap(function (game) { return Object.values(game); }).flat();
    return all.find(function (t) { return t.id === id; });
}

function trainerName(id) {
    var found = findTrainer(id);
    return found ? found.name : "Trainer";
}

// ---------- tabs ----------
var tabs = document.querySelectorAll(".admin__tab");
var panels = document.querySelectorAll(".admin__panel");

tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
        tabs.forEach(function (t) { t.classList.toggle("active", t === tab); });
        panels.forEach(function (p) { p.hidden = p.id !== tab.dataset.panel; });
    });
});

// ---------- overview ----------
function showOverview() {
    var now = new Date();
    var upcoming = allBookings.filter(function (b) { return bookingTime(b) > now; });

    var value = 0;
    allBookings.forEach(function (b) {
        var trainer = findTrainer(b.trainer_id);
        if (trainer) value += trainer.price;
    });

    document.getElementById("statUsers").textContent = allUsers.length;
    document.getElementById("statBookings").textContent = allBookings.length;
    document.getElementById("statUpcoming").textContent = upcoming.length;
    document.getElementById("statValue").textContent = formatPrice(value);
}

// ---------- bookings ----------
var bookingFilter = document.getElementById("bookingFilter");
var bookingList = document.getElementById("bookingList");
var bookingMessage = document.getElementById("bookingMessage");

function makeBookingRow(b, now) {
    var trainer = findTrainer(b.trainer_id);
    var row = el("div", "admin__item");

    var info = el("div");
    info.appendChild(el("b", "", b.skill + " with " + trainerName(b.trainer_id)));
    info.appendChild(el("small", "", (GAME_NAMES[b.game] || b.game) + ", " + formatDate(b.date) + " at " + formatTime(b.hour)));
    info.appendChild(el("small", "", "Booked by " + (b.username || "unknown") + (trainer ? ", " + formatPrice(trainer.price) : "")));
    row.appendChild(info);

    // only sessions that have not started can be moved or cancelled
    if (bookingTime(b) > now) {
        var cancel = el("button", "admin__danger", "Cancel");
        cancel.type = "button";
        cancel.addEventListener("click", function () {
            if (!confirm("Cancel this session for " + (b.username || "this user") + "?")) return;

            Security.client.rpc("admin_cancel_booking", { booking_id: b.id }).then(function (result) {
                if (result.error) {
                    bookingMessage.textContent = "Could not cancel: " + result.error.message;
                    return;
                }
                bookingMessage.textContent = "Session cancelled.";
                loadLists();
            });
        });

        var buttons = el("div", "admin__buttons");

        var move = el("button", "admin__action", "Reschedule");
        move.type = "button";
        move.addEventListener("click", function () {
            if (window.openReschedule) window.openReschedule(b, row);
        });

        buttons.appendChild(move);
        buttons.appendChild(cancel);
        row.appendChild(buttons);
    }

    return row;
}

function showBookings() {
    var now = new Date();
    var which = bookingFilter.value;

    var shown = allBookings.filter(function (b) {
        if (which === "upcoming") return bookingTime(b) > now;
        if (which === "past") return bookingTime(b) <= now;
        return true;
    });

    // upcoming: soonest first. Everything else: newest first.
    shown.sort(function (a, b) {
        return which === "upcoming" ? bookingTime(a) - bookingTime(b) : bookingTime(b) - bookingTime(a);
    });

    bookingList.innerHTML = "";
    if (shown.length === 0) {
        bookingList.appendChild(el("p", "admin__note", "No bookings here."));
        return;
    }
    shown.forEach(function (b) {
        bookingList.appendChild(makeBookingRow(b, now));
    });
}

bookingFilter.addEventListener("change", showBookings);

// ---------- users ----------
var userList = document.getElementById("userList");
var userSearch = document.getElementById("userSearch");
var userMessage = document.getElementById("userMessage");

function makeUserRow(u) {
    var isMe = u.user_id === myId;
    var isAdmin = u.role === "admin";
    var count = Number(u.booking_count);

    var row = el("div", "admin__item");

    var info = el("div");
    info.appendChild(el("b", "", u.username + (isMe ? " (you)" : "") + (isAdmin ? " - admin" : "")));
    info.appendChild(el("small", "", u.email));
    info.appendChild(el("small", "", "Joined " +
        new Date(u.joined).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) +
        ", " + count + (count === 1 ? " session" : " sessions")));
    row.appendChild(info);

    // you cannot change your own role, so you can never lock yourself out
    if (!isMe) {
        var button = el("button", isAdmin ? "admin__danger" : "admin__action", isAdmin ? "Remove admin" : "Make admin");
        button.type = "button";
        button.addEventListener("click", function () {
            var question = isAdmin
                ? "Remove admin rights from " + u.username + "?"
                : "Make " + u.username + " an admin? Admins can change prices, cancel bookings and manage users.";
            if (!confirm(question)) return;

            Security.client.rpc("admin_set_role", {
                target: u.user_id,
                new_role: isAdmin ? "visitor" : "admin"
            }).then(function (result) {
                if (result.error) {
                    userMessage.textContent = "Could not change the role: " + result.error.message;
                    return;
                }
                userMessage.textContent = u.username + (isAdmin ? " is no longer an admin." : " is now an admin.");
                loadLists();
            });
        });
        row.appendChild(button);
    }

    return row;
}

function showUsers() {
    var search = userSearch.value.trim().toLowerCase();

    var shown = allUsers.filter(function (u) {
        return search === "" ||
            u.username.toLowerCase().indexOf(search) !== -1 ||
            u.email.toLowerCase().indexOf(search) !== -1;
    });

    userList.innerHTML = "";
    if (shown.length === 0) {
        userList.appendChild(el("p", "admin__note", "No users found."));
        return;
    }
    shown.forEach(function (u) {
        userList.appendChild(makeUserRow(u));
    });
}

userSearch.addEventListener("input", showUsers);

// ---------- coaches: price and on/off ----------
var coachList = document.getElementById("coachList");
var priceMessage = document.getElementById("priceMessage");

function showCoaches() {
    coachList.innerHTML = "";
    coachInputs = [];

    Object.keys(TRAINERS).forEach(function (game) {
        Object.keys(TRAINERS[game]).forEach(function (skill) {
            TRAINERS[game][skill].forEach(function (t) {
                var row = el("div", "admin__row");
                row.appendChild(el("span", "", t.name + " (" + GAME_NAMES[game] + ", " + skill + ")"));

                var controls = el("div", "admin__controls");

                var check = el("label", "admin__check");
                var active = el("input");
                active.type = "checkbox";
                active.checked = t.active !== false;
                check.appendChild(active);
                check.appendChild(document.createTextNode(" Taking bookings"));

                var price = el("input", "admin__input");
                price.type = "number";
                price.min = "0";
                price.max = "100000";
                price.step = "10";
                price.value = t.price;

                var priceField = el("label", "admin__field");
                priceField.appendChild(el("span", "", "Price (pesos)"));
                priceField.appendChild(price);

                controls.appendChild(check);
                controls.appendChild(priceField);
                row.appendChild(controls);
                coachList.appendChild(row);

                coachInputs.push({ id: t.id, price: price, active: active });
            });
        });
    });
}

document.getElementById("savePrices").addEventListener("click", function () {
    var rows = [];

    for (var i = 0; i < coachInputs.length; i++) {
        var price = Number(coachInputs[i].price.value);
        if (!Number.isInteger(price) || price < 0 || price > 100000) {
            priceMessage.textContent = "Prices must be whole numbers from 0 to 100000.";
            return;
        }
        rows.push({
            trainer_id: coachInputs[i].id,
            price: price,
            active: coachInputs[i].active.checked
        });
    }

    priceMessage.textContent = "Saving...";
    Security.client.from("trainer_prices").upsert(rows).then(function (result) {
        priceMessage.textContent = result.error
            ? "Could not save: " + result.error.message
            : "Saved. Coaches that are switched off no longer show up for booking.";
    });
});

// ---------- site: text, announcement and contact details ----------
var siteMessage = document.getElementById("siteMessage");

function showSite() {
    Security.client.from("site_settings").select("key, value").then(function (result) {
        var settings = {};
        (result.data || []).forEach(function (row) { settings[row.key] = row.value; });

        Object.keys(textFields).forEach(function (key) {
            document.getElementById(textFields[key]).value = settings[key] || "";
        });
        if (!settings.home_banner) document.getElementById("bannerInput").value = DEFAULT_BANNER;

        document.getElementById("imagePreview").src = settings.home_image || DEFAULT_IMAGE;
    });
}

document.getElementById("saveSite").addEventListener("click", function () {
    var toSave = [];
    var toClear = [];

    Object.keys(textFields).forEach(function (key) {
        var value = document.getElementById(textFields[key]).value.trim();
        if (value === "") toClear.push(key);
        else toSave.push({ key: key, value: value });
    });

    for (var i = 0; i < toSave.length; i++) {
        if (toSave[i].value.length > 300) {
            siteMessage.textContent = "Each text can be up to 300 characters.";
            return;
        }
    }

    // an empty box means "go back to the default"
    var jobs = [];
    if (toSave.length > 0) jobs.push(Security.client.from("site_settings").upsert(toSave));
    if (toClear.length > 0) jobs.push(Security.client.from("site_settings").delete().in("key", toClear));

    siteMessage.textContent = "Saving...";
    Promise.all(jobs).then(function (results) {
        var failed = results.find(function (r) { return r.error; });
        siteMessage.textContent = failed
            ? "Could not save: " + failed.error.message
            : "Saved. Empty boxes go back to the default text.";
    });
});

// ---------- site: banner picture ----------
var imageFile = document.getElementById("imageFile");
var imagePreview = document.getElementById("imagePreview");
var imageMessage = document.getElementById("imageMessage");

// show the chosen picture before uploading
imageFile.addEventListener("change", function () {
    if (imageFile.files[0]) imagePreview.src = URL.createObjectURL(imageFile.files[0]);
});

document.getElementById("uploadImage").addEventListener("click", function () {
    var file = imageFile.files[0];

    if (!file) { imageMessage.textContent = "Choose a picture first."; return; }
    if (IMAGE_TYPES.indexOf(file.type) === -1) { imageMessage.textContent = "Use a PNG, JPG or WEBP picture."; return; }
    if (file.size > 2 * 1024 * 1024) { imageMessage.textContent = "The picture must be 2 MB or smaller."; return; }

    imageMessage.textContent = "Uploading...";
    var bucket = Security.client.storage.from("site-images");

    bucket.upload("home-banner", file, { upsert: true, contentType: file.type }).then(function (result) {
        if (result.error) {
            imageMessage.textContent = "Could not upload: " + result.error.message;
            return;
        }

        // the ?v= number makes browsers load the new picture instead of the old one
        var url = bucket.getPublicUrl("home-banner").data.publicUrl + "?v=" + Date.now();

        Security.client.from("site_settings").upsert({ key: "home_image", value: url }).then(function (saved) {
            if (saved.error) {
                imageMessage.textContent = "Uploaded, but could not save it: " + saved.error.message;
                return;
            }
            imagePreview.src = url;
            imageFile.value = "";
            imageMessage.textContent = "Picture saved. It shows on the home page now.";
        });
    });
});

document.getElementById("resetImage").addEventListener("click", function () {
    Security.client.from("site_settings").delete().eq("key", "home_image").then(function (result) {
        if (result.error) {
            imageMessage.textContent = "Could not reset: " + result.error.message;
            return;
        }
        imagePreview.src = DEFAULT_IMAGE;
        imageFile.value = "";
        imageMessage.textContent = "Back to the default picture.";
    });
});

// ---------- load the lists, then start ----------
function loadLists() {
    return Promise.all([
        Security.client.rpc("admin_list_bookings"),
        Security.client.rpc("admin_list_users")
    ]).then(function (results) {
        var failed = results[0].error || results[1].error;
        if (failed) {
            var problem = "Could not load the lists: " + failed.message + " (did you run admin-setup-2.sql?)";
            document.getElementById("overviewMessage").textContent = problem;
            bookingMessage.textContent = problem;
            userMessage.textContent = problem;
            return;
        }

        allBookings = results[0].data || [];
        allUsers = results[1].data || [];
        showOverview();
        showBookings();
        showUsers();

        // transactions, the add-booking form and the activity log (admin-money.js)
        if (window.loadMoney) loadMoney();
    });
}

// only admins get to see the page
ready.then(function () {
    if (!Security.client) {
        location.replace("home.html");
        return;
    }

    Security.client.rpc("is_admin").then(function (result) {
        if (result.data !== true) {
            location.replace("home.html");
            return;
        }

        document.documentElement.style.visibility = "visible";

        Security.getSession().then(function (session) {
            myId = session ? session.id : "";
            loadLists();
        });
        showCoaches();
        showSite();
    });
});
