// guard.js - put this on every page that needs a login (after security.js, and after config.js if the page has it).
// It hides the page, checks the login, and sends logged-out visitors to index.html.
// If security.js did not load, the visitor is sent away too, so a page is never left open by mistake.
(function () {
    // do not let other websites show this page inside a frame
    if (window.top !== window.self) {
        document.documentElement.style.display = "none";
    }

    document.documentElement.style.visibility = "hidden";

    if (typeof Security === "undefined") {
        location.replace("index.html");
        return;
    }

    Security.requireLogin();
})();
