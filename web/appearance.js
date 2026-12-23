(() => {
  const query = matchMedia("(prefers-color-scheme: dark)");
  const get = (key) => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  };
  const mode = () => get("xe.appearance") || "system";
  const classic = () => get("xe.layout") === "classic";
  function apply() {
    const value = mode();
    document.documentElement.dataset.mode =
      value === "system" ? (query.matches ? "dark" : "light") : value;
    document
      .querySelectorAll("[data-appearance]")
      .forEach(
        (el) => (el.value = get(el.dataset.appearance) || el.options[0].value),
      );
    window.dispatchEvent(new Event("xe-appearance"));
  }
  function set(key, value) {
    localStorage.setItem(key, value);
    apply();
  }
  window.XEmailAppearance = { mode, classic, set };
  query.addEventListener("change", apply);
  window.addEventListener("storage", apply);
  apply();
  document.addEventListener("DOMContentLoaded", () => {
    const host = document.getElementById("appearance-options");
    if (!host) return;
    function draw() {
      const en = window.I18n?.getLang() === "en";
      host.replaceChildren();
      for (const [key, title, options] of [
        [
          "xe.appearance",
          en ? "Appearance" : "外观",
          [
            ["system", en ? "System" : "跟随系统"],
            ["light", en ? "Light" : "浅色"],
            ["dark", en ? "Dark" : "深色"],
          ],
        ],
        [
          "xe.layout",
          en ? "Inbox layout" : "收件箱布局",
          [
            ["mail", "Apple Mail"],
            ["classic", en ? "Original" : "原版布局"],
          ],
        ],
      ]) {
        const label = document.createElement("label");
        label.textContent = title;
        const select = document.createElement("select");
        select.dataset.appearance = key;
        for (const [value, name] of options)
          select.add(new Option(name, value));
        select.onchange = () => set(key, select.value);
        label.append(select);
        host.append(label);
      }
      apply();
    }
    draw();
    window.I18n?.onChange(draw);
  });
})();
