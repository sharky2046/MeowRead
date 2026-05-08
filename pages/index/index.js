// pages/index/index.js
const app = getApp();

Page({
  data: {
    chapters: []
  },

  onLoad() {
    this.loadChapters();
  },

  loadChapters() {
    const notesData = app.globalData.notesData;
    this.setData({ chapters: notesData.chapters });
  },

  goToReader(e) {
    const id = String(e.currentTarget.dataset.id);
    wx.navigateTo({
      url: `/pages/reader/reader?id=${id}`
    });
  }
});
