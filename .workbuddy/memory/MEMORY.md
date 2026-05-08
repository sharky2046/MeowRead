# Catch-22 项目长期记忆

## 项目概况
- 微信小程序「第二十二条军规」英文阅读助手
- 含 H5 Web 版（index.html）
- 数据格式：utils/notes-data.js（小程序 module.exports）/ notes-data.js（H5 const DATA）

## 核心设计决策
- **词库来源：纯 Kindle 划线** — 2026-05-08 确认，词库完全基于用户 Kindle 划线，AI 不自行选词
- **划线映射方式：** 通过文本匹配将 My Clippings.txt 中的划线映射到 content/*.json 章节文件
- **级别分类：** 专八/GRE词汇、军事术语、文化典故、进阶词汇、文学表达、金句、专有名词
- **级别配色：** 专八/GRE(#4361ee)、军事术语(#7c3aed)、文化典故(#0891b2)、进阶词汇(#059669)、文学表达(#d97706)、金句(#dc2626)、专有名词(#6b7280)

## 关键文件路径
- Kindle 划线：`/Users/greenlight/Documents/Salt/My Clippings.txt`（UTF-8，书名 "Catch 22 - Joseph Heller"，注意无连字符）
- epub：`/Users/greenlight/Documents/Salt/要有书/Catch-22 (Joseph Heller) (Z-Library).epub`
- 小程序词库：`utils/notes-data.js`
- H5 词库：`notes-data.js`（根目录）
- 章节内容：`content/ch01-ch41.json`
- 目录：`content/toc.json`（key 为 'id'，不是 'chapter'）

## 已知问题
- 2条划线因 epub 文本差异无法映射（"fell just short of"、"Men went mad and were rewarded with medals."）
- 46个词条缺少音标（主要是金句/文学表达等长句）
- ch01/ch28/ch31/ch35/ch40/ch41 无 Kindle 划线，无词汇数据
- H5 的 CSS class 名不能包含 '/' 字符，level 颜色用 JS 函数 getLevelColor() 实现

## 用户偏好
- 不满意 AI 自行选词，要求词库完全来自自己的划线
- 长句划线整句保留（作为金句）
- 注重数据真实性和质量
