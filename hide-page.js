// hide-page.js - hides a page until its own script decides the visitor may see it (used by admin.html).
// It also refuses to be shown inside a frame on another website.
(function () {
    if (window.top !== window.self) {
        document.documentElement.style.display = "none";
    }
    document.documentElement.style.visibility = "hidden";
})();
