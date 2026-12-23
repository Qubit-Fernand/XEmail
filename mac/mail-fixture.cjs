// Local-only preview. All accounts and messages are fictional.
const demoRows = [
  [
    "林晓",
    "lin",
    "「海岸线」摄影展 · 布展确认",
    "你好，\n\n周六上午 10 点，我们在展厅南门碰面。西侧的长墙留给了我们，正好能放下那组三联画。\n\n我把更新后的平面图和作品清单放在了附件里，有两处想再跟你确认一下。\n\n•  入口的第一张照片，换成清晨的灯塔怎么样？\n•  展签统一用米白色，和相纸的颜色更接近。\n\n周四前告诉我就好，我好一起发给印厂。\n\n谢谢，周六见！\n林晓",
    "工作",
    "10:42",
  ],
  [
    "设计周刊",
    "weekly",
    "第 128 期 · 城市里的留白",
    "这一期，我们从三座城市的街角出发，聊聊建筑与公共空间的关系。",
    "订阅",
    "10:16",
  ],
  [
    "陈奕辰",
    "chen",
    "新版本的交互原型",
    "昨天讨论的两个方案我都做了交互稿，方便的话下午一起过一下？",
    "工作",
    "09:38",
  ],
  [
    "GitHub",
    "github",
    "[studio/atlas] Release v2.4.0",
    "This release adds keyboard shortcuts and improves the search experience.",
    "开发",
    "09:12",
  ],
  [
    "周可欣",
    "ke",
    "周末的徒步路线",
    "我查了一下天气，周日上午是晴天，我们可以从靠海的步道开始走。",
    "生活",
    "08:45",
  ],
  [
    "日历",
    "calendar",
    "邀请 · 产品设计评审",
    "周五 14:00 – 15:00，三楼海棠会议室。已邀请你参加本次会议。",
    "工作",
    "08:30",
  ],
  [
    "远山书店",
    "books",
    "十二月新书与读者分享会",
    "本周新到的摄影集和艺术书已在二楼展出，欢迎来翻阅。",
    "订阅",
    "08:15",
  ],
  [
    "许言",
    "xu",
    "展览海报的印刷样张",
    "第一版样张已经寄出，预计明天送达。",
    "工作",
    "08:02",
  ],
  [
    "云盘",
    "drive",
    "共享文件夹有新内容",
    "你关注的文件夹已更新。",
    "开发",
    "07:53",
  ],
  ["读书小组", "bookclub", "一月书单", "下个月一起读哪本书？", "生活", "07:02"],
];
const localDay = new Date().toLocaleDateString("sv-SE");
const demoMail = demoRows.map(
  ([name, id, subject, body, category, time], i) => ({
    id,
    subject,
    body,
    category,
    from_email: name + " <" + id + "@example.com>",
    to_email: "demo@example.com",
    body_html: "",
    received_at: localDay + " " + time + ":00",
    important: [0, 2, 7].includes(i),
    read: ![1, 2, 4, 6, 9].includes(i),
    attachments: i
      ? []
      : [
          { filename: "展厅平面图.pdf", size: 2514000 },
          { filename: "参展作品清单.xlsx", size: 131072 },
        ],
  }),
);
const demoAPI = {
  contacts: [],
  "auth/me": { username: "demo", role: "user" },
  accounts: {
    active_account_id: "1",
    accounts: [
      {
        id: "1",
        label: "个人邮箱",
        settings: { sender_email: "demo@example.com" },
        sync: {},
      },
    ],
  },
  emails: demoMail,
  drafts: [],
  sent: [],
  folders: ["工作", "生活", "订阅", "开发", "垃圾邮件", "未分类"],
  "llm-config": { configured: true },
  "tasks/active": { tasks: [] },
};
module.exports = demoAPI;
