// pages/vocabulary/vocabulary.js
const app = getApp();

const LEVEL_COLORS = {
  '专八/GRE词汇': '#4361ee',
  '军事术语': '#7c3aed',
  '文化典故': '#0891b2',
  '进阶词汇': '#059669',
  '文学表达': '#d97706',
  '金句': '#dc2626',
  '专有名词': '#6b7280'
};

const LEVEL_LABELS = {
  '专八/GRE词汇': '专八/GRE词汇',
  '军事术语': '🎖️ 军事术语',
  '文化典故': '🏛️ 文化典故',
  '进阶词汇': '📖 进阶词汇',
  '文学表达': '✍️ 文学表达',
  '金句': '⭐ 金句',
  '专有名词': '📌 专有名词'
};

Page({
  data: {
    chapterId: '1',
    index: 0,
    word: null,
    chapterTitle: '',
    hasPrev: false,
    hasNext: false,
    mastered: false,
    filterMode: 'all'
  },

  onLoad(options) {
    const chapterId = String(options.chapterId || '1');
    const index = parseInt(options.index) || 0;
    const filterMode = options.filterMode || 'all';

    this.setData({ chapterId, index, filterMode });
    this.loadWord(chapterId, index);
  },

  loadWord(chapterId, index) {
    const notesData = app.globalData.notesData;
    const chapterData = notesData.notesData[chapterId];

    if (chapterData && chapterData.vocabulary) {
      const vocabulary = chapterData.vocabulary;
      const word = vocabulary[index];
      const mastered = this._isMastered(chapterId, index);

      if (word) {
        this.setData({
          word: word,
          chapterTitle: chapterData.chapterTitle,
          hasPrev: index > 0,
          hasNext: index < vocabulary.length - 1,
          mastered: mastered
        });
      }
    }
  },

  // ── 已掌握相关 ──────────────────────────────────────

  _storageKey(chapterId) {
    return `catch22_mastered_${chapterId}`;
  },

  _isMastered(chapterId, index) {
    try {
      const raw = wx.getStorageSync(this._storageKey(chapterId));
      if (raw) {
        const arr = JSON.parse(raw);
        return arr.some(item => item.index === index);
      }
    } catch (e) { /* ignore */ }
    return false;
  },

  _toggleMastered() {
    const { chapterId, index, mastered } = this.data;
    const key = this._storageKey(chapterId);

    try {
      let arr = [];
      const raw = wx.getStorageSync(key);
      if (raw) arr = JSON.parse(raw);

      if (mastered) {
        // 移除
        arr = arr.filter(item => item.index !== index);
      } else {
        // 添加
        const word = app.globalData.notesData.notesData[chapterId].vocabulary[index];
        arr.push({
          index: index,
          word: word ? word.word : '',
          masteredAt: new Date().toISOString()
        });
      }

      wx.setStorageSync(key, JSON.stringify(arr));
      this.setData({ mastered: !mastered });

      wx.showToast({
        title: !mastered ? '✓ 已标记为掌握' : '↩ 已取消掌握',
        icon: 'none',
        duration: 1200
      });
    } catch (e) {
      wx.showToast({ title: '操作失败', icon: 'none' });
    }
  },

  toggleMastered() {
    this._toggleMastered();
  },

  // ── 导航 ────────────────────────────────────────────

  prevWord() {
    if (this.data.hasPrev) {
      const newIndex = this.data.index - 1;
      this.setData({ index: newIndex });
      this.loadWord(this.data.chapterId, newIndex);
    }
  },

  nextWord() {
    if (this.data.hasNext) {
      const newIndex = this.data.index + 1;
      this.setData({ index: newIndex });
      this.loadWord(this.data.chapterId, newIndex);
    }
  },

  navigateBack() {
    wx.navigateBack();
  },

  // ── 辅助 ────────────────────────────────────────────

  getLevelColor(level) {
    return LEVEL_COLORS[level] || '#4361ee';
  },

  getLevelLabel(level) {
    return LEVEL_LABELS[level] || level;
  }
});
