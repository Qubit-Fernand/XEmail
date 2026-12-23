(() => {
  const $ = (q) => document.querySelector(q),
    all = (q) => [...document.querySelectorAll(q)];
  const paths = {
    sidebar:
      "M4 4h16q2 0 2 2v12q0 2-2 2H4q-2 0-2-2V6q0-2 2-2z M9 4v16 M5 8h1 M5 11h1 M5 14h1",
    compose:
      "M13 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-8 M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4z M17 4l3 3",
    mail: "M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2z M3 6l9 7 9-7",
    inbox: "M2 13l3-8h14l3 8v5q0 2-2 2H4q-2 0-2-2z M2 13h6l1.5 3h5l1.5-3h6",
    flag: "M5 22V4q4-3 8-1t7 0v11q-3 2-7 0t-8 1",
    sent: "M2 10L22 2l-8 20-3-9z M11 13L22 2",
    draft: "M5 3h10l4 4v13q0 1-1 1H6q-1 0-1-1z M14 3v5h5 M8 12h8 M8 16h5",
    trash:
      "M3 6h18 M9 6V3h6v3 M5 6l1 14q0 1 2 1h8q2 0 2-1l1-14 M10 10v7 M14 10v7",
    junk: "M3 9h18v10q0 2-2 2H5q-2 0-2-2z M2 4h20v5H2z M10 12l4 5 M14 12l-4 5",
    folder: "M2 6q0-2 2-2h5l2 2h9q2 0 2 2v10q0 2-2 2H4q-2 0-2-2z M2 9h20",
    done: "M21 12a9 9 0 1 1-9-9 9 9 0 0 1 9 9z M8 12l3 3 5-6",
    reply: "M10 5l-8 7 8 7v-4q7-1 12 5-1-11-12-11z",
    forward: "M14 5l8 7-8 7v-4q-7-1-12 5Q3 9 14 9z",
    clip: "M8 13l7-7a2.3 2.3 0 0 1 3 3L9 18a4 4 0 0 1-6-6l9-9a6 6 0 0 1 8 8L10 21",
    ai: "M10 4q.8 8 8 8-7.2.5-8 9-.5-8.5-8-9 7-.5 8-8z M19 1v6 M16 4h6 M19 16v4 M17 18h4",
    search: "M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0 M15 15l6 6",
    filter: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M7 9h10 M9 12h6 M11 15h2",
    download: "M12 4v12 M7 11l5 5 5-5 M4 15v4q0 1 1 1h14q1 0 1-1v-4",
    more: "M5 12h.2 M12 12h.2 M19 12h.2",
    refresh: "M20 9a8.5 8.5 0 1 0 0 6 M20 3v6h-6",
    settings:
      "M3 6h6m4 0h8 M3 12h10m4 0h4 M3 18h3m4 0h11 M13 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M17 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M10 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
    pin: "M15 2l7 7-4 1-5 5v5l-9-9h5l5-5z M9 15l-7 7",
    sun: "M12 2v2m0 16v2M2 12h2m16 0h2 M5 5l1 1m12 12 1 1 M5 19l1-1M18 6l1-1 M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0",
  };
  const icon = (name, s = 19) =>
    '<svg aria-hidden="true" width="' +
    s +
    '" height="' +
    s +
    '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' +
    (name === "more" ? 3.6 : 1.75) +
    '" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    paths[name] +
    '"/></svg>';
  const action = (name, label, tag = name) =>
    '<button title="' +
    label +
    '" aria-label="' +
    label +
    '" data-action="' +
    tag +
    '">' +
    icon(name) +
    "</button>";
  if (
    !window.XEmailAppearance ||
    XEmailAppearance.classic() ||
    innerWidth <= 820
  )
    return;
  const tr = (cn, en) => (I18n.getLang() === "en" ? en : cn);
  const app = $(".app"),
    layout = $("#layout"),
    detail = $("#detail");
  const sheet = document.createElement("link");
  sheet.rel = "stylesheet";
  sheet.href = "/appearance/mail.css";
  const bar = document.createElement("div"),
    profile = document.createElement("div");
  bar.className = "appleBar";
  profile.className = "profile";
  const acct = $("#account_switcher");
  const getAction = (id) => bar.querySelector('[data-action="' + id + '"]');
  const colors = [
    "#6988cf,#375ac2",
    "#4ab4a9,#087f78",
    "#bd8ae0,#8553bc",
    "#636670,#292c31",
    "#ee9356,#bd533b",
    "#f27285,#d53a56",
    "#70ae7d,#2b754d",
    "#7594ab,#365776",
  ];
  function avatar(label) {
    const el = document.createElement("div");
    el.className = "avatar";
    el.ariaHidden = "true";
    const clean = String(label || "")
      .replace(/^致\s+|^To\s+/, "")
      .split("@")[0]
      .trim();
    let hash = 0;
    for (const c of clean) hash = (hash * 31 + c.codePointAt(0)) >>> 0;
    const words = clean.split(/[ ._-]+/).filter(Boolean);
    el.textContent =
      (words.length > 1
        ? words[0][0] + words.at(-1)[0]
        : Array.from(clean).slice(-2).join("")
      ).toUpperCase() || "@";
    if (words.length === 1 && /^[a-z]/i.test(clean))
      el.textContent = clean.slice(0, 2).toUpperCase();
    el.style.background =
      "linear-gradient(150deg," + colors[hash % colors.length] + ")";
    return el;
  }
  function profileSync() {
    const u = CURRENT_USER?.username || "XEmail",
      active = acct.selectedOptions[0];
    const email = ACTIVE_ACCOUNT?.settings?.sender_email;
    const label = active?.textContent || tr("添加邮箱", "Add account");
    const b = profile.querySelector(".identity");
    b.replaceChildren(avatar(email || u));
    const txt = document.createElement("span"),
      small = document.createElement("small");
    txt.textContent = u;
    small.textContent = email || label;
    txt.append(small);
    b.append(txt);
    b.title =
      label +
      " · " +
      tr(
        "切换账号 / 自动收信 / 退出",
        "Switch accounts / Auto receive / Log out",
      );
    const mode = XEmailAppearance.mode();
    profile.querySelector("[data-action=mode]").title =
      tr("外观 · ", "Appearance · ") +
      {
        light: tr("浅色", "Light"),
        dark: tr("深色", "Dark"),
        system: tr("跟随系统", "System"),
      }[mode];
  }
  function drawBar() {
    bar.innerHTML =
      '<div class="sideTop"><a href="/settings" title="' +
      tr("设置", "Settings") +
      '"><img src="/logo.svg" alt="">XEmail</a>' +
      action("sidebar", tr("显示或隐藏邮箱", "Toggle sidebar")) +
      "</div>" +
      '<div class="listTop"><div class="mailTitle"><b></b><small></small></div>' +
      action("mail", tr("收取邮件", "Get mail"), "receive") +
      action("compose", tr("写邮件", "Compose")) +
      "</div>" +
      '<div class="mainTools"><div class="group">' +
      action("trash", tr("删除", "Delete")) +
      action("folder", tr("移动到", "Move to"), "move") +
      action("mail", tr("标记未读", "Mark unread"), "unread") +
      "</div>" +
      '<div class="group">' +
      action("reply", tr("回复", "Reply")) +
      action("forward", tr("转发", "Forward")) +
      "</div>" +
      '<div class="group">' +
      action("flag", tr("重要", "Important"), "important") +
      action("ai", tr("AI 处理", "AI assistant")) +
      action("more", tr("更多邮件操作", "More message actions")) +
      "</div>" +
      '<button class="classify" data-action="classify" title="' +
      tr("智能分类设置", "Classification settings") +
      '">' +
      icon("ai", 17) +
      tr("智能分类", "Classify") +
      "</button>" +
      "<label>" +
      icon("search", 17) +
      '<input type="search" aria-label="' +
      tr("搜索邮件", "Search mail") +
      '" placeholder="' +
      tr("搜索", "Search") +
      '"></label>' +
      action(
        "filter",
        tr(
          "全部工具 · 账号、智能检索、合并邮件",
          "All tools · Accounts, AI search and grouping",
        ),
        "tools",
      ) +
      "</div>";
    profile.innerHTML =
      '<button class="identity"></button>' +
      action("sun", tr("切换外观", "Change appearance"), "mode") +
      '<a href="/settings" title="' +
      tr("设置", "Settings") +
      '">' +
      icon("settings", 17) +
      "</a>";
    const field = bar.querySelector("input");
    field.value = $("#mail_search_keyword").value;
    field.oninput = () => {
      $("#mail_search_keyword").value = field.value;
      searchEmails();
    };

    profileSync();
    syncHead();
    syncActions();
  }
  function syncSearch() {
    bar.querySelector("input").value = $("#mail_search_keyword").value;
  }
  function syncHead() {
    const current = tr("收件箱", "Inbox");
    const title = $("#current_folder_name").textContent;
    bar.querySelector(".mailTitle b").textContent =
      currentFolder === "__all__" ? current : title;
    const count = $("#current_folder_count").textContent;
    const unread =
      folderKind(currentFolder) === "inbox" && !MAIL_SEARCH.keyword
        ? currentList().filter((m) => !m.read).length
        : 0;
    bar.querySelector(".mailTitle small").textContent =
      count +
      (unread ? tr("，" + unread + " 封未读", ", " + unread + " unread") : "");
    syncSearch();
    profileSync();
  }
  function syncLayout() {
    for (const n of ["sidebar", "maillist"])
      app.style.setProperty(
        "--" + n,
        layout.style.getPropertyValue("--col-" + n) ||
          (n === "sidebar" ? "220px" : "360px"),
      );
    getAction("classify").classList.toggle(
      "on",
      !layout.classList.contains("prompts-hidden"),
    );
  }
  function nav() {
    const list = $("#folder_list"),
      f = (k) => list.querySelector('[data-key="' + k + '"]');
    if (!f("__all__") || list.querySelector(".aNav")) return;
    const icons = {
      __all__: "inbox",
      __important__: "flag",
      __formerly_important__: "done",
      __sent__: "sent",
      __drafts__: "draft",
      __trash__: "trash",
      垃圾邮件: "junk",
    };
    const h = list.querySelector("h4"),
      first = document.createElement("h4");
    first.className = "aNav";
    first.textContent = tr("个人收藏", "Favorites");
    h.querySelector("span").textContent = tr("智能文件夹", "Smart folders");
    list.prepend(
      first,
      f("__all__"),
      f("__important__"),
      f("__formerly_important__"),
      f("__drafts__"),
      f("__sent__"),
    );
    for (const row of list.querySelectorAll(".folder")) {
      const name = row.querySelector(".name"),
        ic = name?.querySelector(".icon");
      if (!ic) continue;
      ic.innerHTML = icon(icons[row.dataset.key] || "folder", 18);
      if (row.dataset.key === "__all__")
        name.lastChild.textContent = tr("收件箱", "Inbox");
    }
  }
  function cards() {
    for (const r of all("#list_body .mail-item:not(.skeleton)")) {
      const who = r.querySelector(".who"),
        tm = r.querySelector(".time");
      if (!who || !tm || r.querySelector(".avatar")) continue;
      who.title = who.textContent;
      r.prepend(avatar(who.textContent));
      for (const [selector, key] of [
        [".attach", "clip"],
        [".pin", "pin"],
        [".important-badge", "flag"],
      ]) {
        const el = r.querySelector(selector);
        if (!el) continue;
        const i = document.createElement("i");
        i.title = el.title || el.textContent;
        i.innerHTML = icon(key, 13);
        i.className =
          key + (el.classList.contains("handled") ? " handled" : "");
        tm.prepend(i);
      }
    }
    syncHead();
  }
  function syncActions() {
    for (const id of [
      "trash",
      "move",
      "unread",
      "reply",
      "forward",
      "important",
      "ai",
    ]) {
      const orig = detail.querySelector("#btn_" + id),
        btn = getAction(id);
      btn.disabled = !orig || orig.disabled;
      if (orig) {
        btn.title = orig.title || orig.textContent;
        btn.setAttribute("aria-label", btn.title);
      }
    }
    getAction("important").classList.toggle(
      "on",
      !!detail.querySelector("#btn_important.important-on"),
    );
    getAction("more").disabled = !detail.querySelector(
      ".detail-header-actions",
    );
    getAction("receive").disabled = $("#btn_receive").disabled;
  }
  function message() {
    syncActions();
    const h = detail.querySelector(".detail-header-main");
    // Thread cards, sent mail, drafts and trash keep their own contextual controls.
    if (
      !h ||
      !detail.querySelector("#btn_important") ||
      h.querySelector(".senderBlock")
    )
      return;
    const item = allEmails.find((x) => x.id === currentEmailId);
    if (!item) return;
    const addr = h.querySelector(".addr-chip"),
      name = addr?.dataset.name || fromName(item.from_raw || item.from_email);
    const block = document.createElement("button");
    block.className = "senderBlock";
    block.type = "button";
    block.append(avatar(name));
    const info = document.createElement("div");
    const b = document.createElement("b");
    b.textContent = name;
    info.append(b);
    const small = document.createElement("small");
    small.textContent =
      tr("收件人　", "To: ") + (item.to_raw || item.to_email || "—") + "  ⌄";
    info.append(small);
    block.append(info);
    const time = document.createElement("time");
    const stamp = item.received_at || "";
    const date = new Date(stamp);
    time.title = stamp;
    time.textContent = Number.isNaN(date.valueOf())
      ? stamp
      : date.toLocaleString(tr("zh-CN", "en-US"), {
          dateStyle: "medium",
          timeStyle: "short",
        });
    block.append(time);
    block.title =
      (addr?.dataset.email || item.from_email || "") +
      " · " +
      tr("显示完整邮件头", "Show message details");
    block.onclick = () =>
      block.setAttribute(
        "aria-expanded",
        String(h.classList.toggle("expanded")),
      );
    h.prepend(block);
    h.closest(".detail-header").classList.add("mailHeader");
    const a = detail.querySelector(".detail-scroll > .attachments");
    if (a) {
      detail.querySelector(".detail-scroll").append(a);
      for (const chip of a.querySelectorAll(".attach-chip")) {
        const ext = (chip.dataset.filename || "")
          .split(".")
          .pop()
          .slice(0, 4)
          .toUpperCase();
        const file = document.createElement("b");
        file.textContent = ext;
        file.className =
          "fileIcon " +
          (ext === "PDF" ? "red" : /^(XLS|CSV)/.test(ext) ? "green" : "blue");
        chip.prepend(file);
        chip.insertAdjacentHTML("beforeend", icon("download", 17));
      }
    }
  }
  function tools() {
    const open = app.classList.toggle("toolsOpen");
    getAction("tools").setAttribute("aria-expanded", String(open));
    if (open) syncSearch();
  }
  bar.onclick = (e) => {
    const a = e.target.closest("button")?.dataset.action;
    if (!a) return;
    if (a === "sidebar") app.classList.toggle("compact");
    else if (a === "tools") tools();
    else if (a === "classify") $("#btn_toggle_prompts").click();
    else if (a === "compose") openCompose();
    else if (a === "more")
      detail.querySelector(".detail-header-actions")?.classList.toggle("shown");
    else if (a === "move") {
      e.stopPropagation();
      toggleMoveMenu(getAction("move"), $("#move_menu_list"));
    } else $("#btn_" + a)?.click();
  };
  profile.onclick = (e) => {
    if (e.target.closest(".identity")) {
      if (acct.options.length) tools();
      else location.href = "/settings";
    }
    if (e.target.closest("[data-action=mode]")) {
      const modes = ["system", "light", "dark"];
      XEmailAppearance.set(
        "xe.appearance",
        modes[(modes.indexOf(XEmailAppearance.mode()) + 1) % 3],
      );
      setStatus(profile.querySelector("[data-action=mode]").title);
    }
  };
  window.addEventListener("xe-appearance", profileSync);
  function watch(node, fn, options = { childList: true }) {
    new MutationObserver(fn).observe(node, options);
  }
  $("#mail_search_keyword").addEventListener("input", syncSearch);
  drawBar();
  document.head.append(sheet);
  app.prepend(bar);
  app.append(profile);
  watch($("#folder_list"), nav);
  watch($("#list_body"), cards);
  watch(detail, message);
  watch(acct, profileSync);
  watch(layout, syncLayout, {
    attributes: true,
    attributeFilter: ["style", "class"],
  });
  watch($("#btn_receive"), syncActions, {
    attributes: true,
    attributeFilter: ["disabled"],
  });
  watch($("#status"), () => {
    $("#status").title = $("#status").textContent;
  });
  I18n.onChange(() => {
    drawBar();
    syncLayout();
  });
  syncLayout();
  nav();
  cards();
  message();
})();
