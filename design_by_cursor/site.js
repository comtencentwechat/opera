(function () {
  var buttons = Array.prototype.slice.call(document.querySelectorAll(".cast button"));
  var stage = document.getElementById("bios");
  var articles = Array.prototype.slice.call(stage.querySelectorAll(".sheet"));

  function closeAll() {
    buttons.forEach(function (button) {
      button.setAttribute("aria-expanded", "false");
    });
    articles.forEach(function (article) {
      article.hidden = true;
    });
    stage.classList.remove("is-open");
  }

  function open(button) {
    var panel = document.getElementById(button.getAttribute("aria-controls"));
    var already = button.getAttribute("aria-expanded") === "true";
    closeAll();
    if (already) {
      button.focus();
      return;
    }
    button.setAttribute("aria-expanded", "true");
    panel.hidden = false;
    stage.classList.add("is-open");
  }

  buttons.forEach(function (button) {
    button.addEventListener("click", function () {
      open(button);
    });
  });

  stage.addEventListener("click", function (event) {
    var closer = event.target.closest("[data-close]");
    if (!closer) return;
    var article = closer.closest(".sheet");
    var opener = document.querySelector('[aria-controls="' + article.id + '"]');
    closeAll();
    if (opener) opener.focus();
  });

  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape" || !stage.classList.contains("is-open")) return;
    var opener = document.querySelector('.cast button[aria-expanded="true"]');
    closeAll();
    if (opener) opener.focus();
  });
})();
