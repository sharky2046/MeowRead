// pages/background/background.js
const app = getApp();

Page({
  data: {
    chapterId: '1',
    index: 0,
    background: null,
    chapterTitle: '',
    hasPrev: false,
    hasNext: false
  },

  onLoad(options) {
    const chapterId = String(options.chapterId || '1');
    const index = parseInt(options.index) || 0;
    
    this.setData({ chapterId, index });
    this.loadBackground(chapterId, index);
  },

  loadBackground(chapterId, index) {
    const notesData = app.globalData.notesData;
    const chapterData = notesData.notesData[chapterId];
    
    if (chapterData && chapterData.background) {
      const backgrounds = chapterData.background;
      const bg = backgrounds[index];
      
      if (bg) {
        this.setData({
          background: bg,
          chapterTitle: chapterData.chapterTitle,
          hasPrev: index > 0,
          hasNext: index < backgrounds.length - 1
        });
      }
    }
  },

  prevBg() {
    if (this.data.hasPrev) {
      const newIndex = this.data.index - 1;
      this.setData({ index: newIndex });
      this.loadBackground(this.data.chapterId, newIndex);
    }
  },

  nextBg() {
    if (this.data.hasNext) {
      const newIndex = this.data.index + 1;
      this.setData({ index: newIndex });
      this.loadBackground(this.data.chapterId, newIndex);
    }
  }
});
