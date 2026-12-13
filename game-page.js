// game-page.js - builds a game's training page (skill tabs, booking boxes and previews of the other games)
// from games.js. The page only needs <body data-game="Valorant"> (the game's key in games.js).
(function () {
    var key = document.body.dataset.game;
    var game = null;
    GAMES.forEach(function (g) {
        if (g.key === key) game = g;
    });

    var tabs = document.getElementById("skillTabs");
    var panels = document.getElementById("skillPanels");

    if (!game) {
        panels.textContent = "This game was not found.";
        return;
    }

    document.title = game.name + " training";

    // show one skill and hide the others
    function show(index) {
        var skillTabs = tabs.querySelectorAll("[data-skill-tab]");
        Array.prototype.forEach.call(skillTabs, function (tab, i) {
            tab.classList.toggle("active", i === index);
        });
        Array.prototype.forEach.call(panels.children, function (panel, i) {
            panel.classList.toggle("active", i === index);
        });
    }

    game.skills.forEach(function (skill, index) {
        // the tab in the side menu
        var tab = document.createElement("li");
        tab.textContent = skill.name;
        tab.tabIndex = 0;
        tab.setAttribute("data-skill-tab", "");
        tab.addEventListener("click", function () { show(index); });
        tab.addEventListener("keydown", function (e) {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                show(index);
            }
        });
        tabs.appendChild(tab);

        // the page for that skill: title, text and the booking box (booking.js fills it in)
        var panel = document.createElement("div");
        var title = document.createElement("h1");
        var text = document.createElement("p");
        var box = document.createElement("div");

        panel.setAttribute("data-tab-content", "");
        title.textContent = skill.name;
        text.textContent = skill.text;
        box.className = "booking";
        box.setAttribute("data-game", game.key);
        box.setAttribute("data-skill", skill.name);

        panel.appendChild(title);
        panel.appendChild(text);
        panel.appendChild(box);
        panels.appendChild(panel);
    });

    show(0);

    // ---------- previews of the other games ----------
    var others = GAMES.filter(function (g) { return g.key !== game.key; });

    // one small card: a colored square with the short name, the game name, and some of its skills
    function makePreview(other) {
        var link = document.createElement("a");
        var thumb = document.createElement("div");
        var text = document.createElement("div");
        var name = document.createElement("b");
        var skills = document.createElement("small");

        link.className = "preview";
        link.href = other.page;
        thumb.className = "preview__thumb";
        thumb.style.backgroundColor = other.color;
        if (other.image) {
            thumb.style.backgroundImage = "url(" + JSON.stringify(other.image) + ")";
            thumb.style.backgroundSize = "cover";
            thumb.style.backgroundPosition = "center";
        } else {
            thumb.textContent = other.short || other.name.slice(0, 3);
        }
        text.className = "preview__text";
        name.textContent = other.name;
        skills.textContent = other.skills.map(function (s) { return s.name; }).join(", ");

        text.appendChild(name);
        text.appendChild(skills);
        link.appendChild(thumb);
        link.appendChild(text);
        return link;
    }

    if (others.length === 0) return;

    // in the side menu (computers): under the skills
    var label = document.createElement("li");
    label.className = "is__label";
    label.textContent = "Other games";
    tabs.appendChild(label);

    others.forEach(function (other) {
        var item = document.createElement("li");
        item.className = "is__other";
        item.appendChild(makePreview(other));
        tabs.appendChild(item);
    });

    // under the page (phones, where the side menu becomes a tab bar)
    var section = document.querySelector(".itemselection");
    var strip = document.createElement("div");
    var heading = document.createElement("h2");
    var row = document.createElement("div");

    strip.className = "other-games";
    heading.textContent = "Other games";
    row.className = "other-games__row";

    others.forEach(function (other) {
        row.appendChild(makePreview(other));
    });

    strip.appendChild(heading);
    strip.appendChild(row);
    section.appendChild(strip);
})();
