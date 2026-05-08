// pages/reader/reader.js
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

const LEVEL_BADGES = {
  '专八/GRE词汇': '',
  '军事术语': '🎖️ 军事',
  '文化典故': '🏛️ 文化',
  '进阶词汇': '📖 进阶',
  '文学表达': '✍️ 表达',
  '金句': '⭐ 金句',
  '专有名词': '📌 专有'
};

Page({
  data: {
    chapterId: '1',
    chapter: null,
    activeTab: 'vocabulary',
    viewMode: 'list',
    filterMode: 'all',
    vocabulary: [],
    background: [],
    allVocabulary: [],
    displayVocabulary: [],
    masteredSet: {},
    filterCounts: { total: 0, mastered: 0, unmastered: 0 }
  },

  onLoad(options) {
    const id = options.id ? String(options.id) : '1';
    this.setData({ chapterId: id });
    this.loadChapter(id);
  },

  loadChapter(id) {
    try {
      const notesData = app.globalData.notesData;
      const chapterData = notesData && notesData.notesData ? notesData.notesData[id] : null;

      if (!chapterData) {
        console.error('章节数据未找到:', id, 'available:', Object.keys(notesData.notesData || {}));
        wx.showToast({ title: '章节数据未找到', icon: 'none' });
        return;
      }

      wx.setNavigationBarTitle({ title: chapterData.chapterTitle });
      const allVocab = chapterData.vocabulary || [];
      const masteredSet = this._loadMasteredSet(id);

      this.setData({
        chapter: { title: chapterData.chapterTitle },
        allVocabulary: allVocab,
        vocabulary: allVocab,
        background: chapterData.background || [],
        masteredSet: masteredSet
      });

      this._applyFilter();
      this._updateFilterCounts();
    } catch (err) {
      console.error('loadChapter 错误:', err);
      wx.showToast({ title: '加载失败', icon: 'none' });
    }
  },

  _storageKey(chapterId) {
    return `catch22_mastered_${chapterId}`;
  },

  _loadMasteredSet(chapterId) {
    try {
      const raw = wx.getStorageSync(this._storageKey(chapterId));
      if (raw) {
        const arr = JSON.parse(raw);
        const set = {};
        arr.forEach(item => { set[item.index] = true; });
        return set;
      }
    } catch (e) { /* ignore */ }
    return {};
  },

  _saveMastered(chapterId, set) {
    const arr = Object.keys(set)
      .map(idx => parseInt(idx))
      .filter(idx => set[idx])
      .map(idx => ({
        index: idx,
        word: (this.data.allVocabulary[idx] || {}).word || '',
        masteredAt: new Date().toISOString()
      }));
    wx.setStorageSync(this._storageKey(chapterId), JSON.stringify(arr));
  },

  _applyFilter() {
    const { allVocabulary, masteredSet, filterMode } = this.data;
    let display;

    if (filterMode === 'mastered') {
      display = allVocabulary.filter((_, i) => masteredSet[i]);
    } else if (filterMode === 'unmastered') {
      display = allVocabulary.filter((_, i) => !masteredSet[i]);
    } else {
      display = [...allVocabulary];
    }

    display = display.map((item, i) => ({
      ...item,
      __realIdx__: allVocabulary.indexOf(item)
    }));

    this.setData({ displayVocabulary: display });
  },

  _updateFilterCounts() {
    const { allVocabulary, masteredSet } = this.data;
    const total = allVocabulary.length;
    const mastered = Object.keys(masteredSet).filter(k => masteredSet[k]).length;
    this.setData({
      filterCounts: {
        total,
        mastered,
        unmastered: total - mastered
      }
    });
  },

  switchFilter(e) {
    const mode = e.currentTarget.dataset.mode;
    this.setData({ filterMode: mode });
    this._applyFilter();
  },

  toggleMastered(e) {
    const displayIndex = e.currentTarget.dataset.index;
    const item = this.data.displayVocabulary[displayIndex];
    const realIdx = item
      ? (item.__realIdx__ !== undefined ? item.__realIdx__ : this.data.allVocabulary.indexOf(item))
      : displayIndex;
    const { masteredSet, chapterId } = this.data;

    masteredSet[realIdx] = !masteredSet[realIdx];
    this._saveMastered(chapterId, masteredSet);
    this.setData({ masteredSet: masteredSet });
    this._applyFilter();
    this._updateFilterCounts();

    const word = (item || {}).word || '';
    wx.showToast({
      title: masteredSet[realIdx] ? `✓ 已掌握：${word}` : `↩ 已取消：${word}`,
      icon: 'none',
      duration: 1200
    });
  },

  switchTab(e) {
    const tab = e.currentTarget.dataset.tab;
    this.setData({ activeTab: tab });
  },

  setViewMode(e) {
    const mode = e.currentTarget.dataset.mode;
    this.setData({ viewMode: mode });
  },

  goToVocabulary(e) {
    const displayIndex = e.currentTarget.dataset.index;
    const item = this.data.displayVocabulary[displayIndex];
    const realIndex = item
      ? (item.__realIdx__ !== undefined ? item.__realIdx__ : this.data.allVocabulary.indexOf(item))
      : displayIndex;

    wx.navigateTo({
      url: `/pages/vocabulary/vocabulary?chapterId=${this.data.chapterId}&index=${realIndex}&filterMode=${this.data.filterMode}`
    });
  },

  goToBackground(e) {
    const index = e.currentTarget.dataset.index;
    wx.navigateTo({
      url: `/pages/background/background?chapterId=${this.data.chapterId}&index=${index}`
    });
  },

  getLevelColor(level) {
    return LEVEL_COLORS[level] || '#4361ee';
  },

  getLevelBadge(level) {
    return LEVEL_BADGES[level] || '';
  },

  isMastered(index) {
    return !!this.data.masteredSet[index];
  }
});
