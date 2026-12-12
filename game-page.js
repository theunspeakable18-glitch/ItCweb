// game-page.js - builds a game's training page (skill tabs and booking boxes) from games.js.
// The page only needs <body data-game="Valorant"> (the game's key in games.js).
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
        Array.prototype.forEach.call(tabs.children, function (tab, i) {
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
})();
