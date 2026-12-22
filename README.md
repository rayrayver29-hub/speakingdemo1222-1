# Compatible · 办公室版

[第一关 · 办公室](https://rayrayver29-hub.github.io/speakingdemo1222-1/)　｜　[第二关 · 进店实战](https://rayrayver29-hub.github.io/speakingdemo1222-1/#v2)

请在浏览器中打开上面的课程链接。课程使用模拟录音，不采集声音。

## 部署与维护

页面和素材使用相对路径。入口为根目录的 `index.html`，无需安装依赖。本地预览时，可在仓库根目录运行 `python3 -m http.server 8000`，打开 http://localhost:8000/ 。

第一关使用根目录的 `office.part1.bin` 至 `office.part3.bin`、定格图和示范音频。第二关页面与素材在 `shop/`，其中 `shop/trip/` 包含办公室热身、传送门和进店实战视频。

三个分片按数字顺序拼接为同一个 MP4，浏览器自动完成拼接，播放时共用一条时间轴。
