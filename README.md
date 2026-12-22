# WUNPARK Shanghai

英文多页网站使用 TypeScript 和 Vite。安装依赖用 `pnpm install`，开发用 `pnpm dev`，生成生产版本用 `pnpm build`。发布到站点根目录时使用整个 dist 目录。

| 页面 | 文件 |
|---|---|
| 首页 | index.html |
| Explore 主题区与项目筛选 | worlds.html |
| Pricing 门票参考价 | pricing.html |
| Contact 地址与问路 | contact.html |
| Event 活动 | event.html |
| 娱乐 | lounge.html |
| 品牌 | about.html |
| 到访 | visit.html |

Explore 支持 #zone-1 至 #zone-4。共享导航、画廊、筛选和计数在 src/main.ts，首页幻灯片在 src/slideshow.ts，视觉和动画在 src/style.css。

## 内容来源

- [ESAC 场馆设计案例](https://www.esacart.com/wunpark-shanghai-sports-entertainment-center-design.html) 提供 0–5.webp、四区故事、三层空间及项目设计参数。图集中的设计效果图与现场可能有差异。
- [上海虹口区开业报道](https://www.shhk.gov.cn/slh/038001/20260330/547bdf3c-65e2-4e9c-bc05-657b2623f271.html) 提供 6–11.webp，依次为摩托、滑梯、赛车、入口、餐饮及装置实拍。采用原文第 1、2、3、4、8、9 张图片。
- [Conecta Asia 上海太阳宫店票务条目](https://conectaasia.mx/atraccion/b06da4d0-dde5-4074-8f09-ca76f12810d5) 提供 Pricing 页的第三方参考价。票种分组参考 [Urban Air](https://www.urbanair.com/california-fullerton/)。
- Event 页的询价表单参考 [Good Coconut](https://goodcoconutusa.com/contact-us/?topic=catering) 和 [Sky Zone](https://www.skyzone.com/how-to-book-a-trampoline-park-party-room/)。访客可在浏览器中生成并复制询价内容，由场馆确认预订。

上线前确认照片使用授权、品牌拼写（素材为 WUNPARK）、正式标志、实际开放项目、团体服务和票务渠道。设计页面给出的面积为 5000 多平方米，开业报道为 4000 平方米，本站暂未采用该数字。

## Contact 与旧链接

- [上海市英文官网](https://english.shanghai.gov.cn/en-ShoppingCenters/20260826/3752b36cac5e48f7ba78b88b6d060a65.html) 和虹口区报道用于核对地址及楼层。
- [高德太阳宫商场条目](https://www.amap.com/place/B0GU3UK6MZ) 提供临平路站 1 号口及商场问路号码。尚未核实场馆直线或邮箱。
- attractions.html 保留旧网址并将查询参数和分区片段传给 worlds.html。项目文案位于 src/main.ts。

## 首页开屏与四区轮播

首页首次打开播放约 2.1 秒的三栏笔刷动画。每栏用时 500 毫秒，起笔间隔 400 毫秒。可用 Skip intro 或 Esc 跳过。同一标签页用 sessionStorage 记住开屏状态。[重播入口](http://127.0.0.1:5173/?intro=1) 可再次播放。带页内锚点的链接和启用减少动态效果的系统直接进入首页。

导航下方的 3D 场景按 Time Rift、Interstellar Adventure、Detective Base、Noah’s Ark 循环播放。各区停留 5 秒，转场约 0.82 秒。可用点击、横滑、前后按钮、分段进度条或左右方向键切换。Explore zone 直达该区项目，View gallery 从该区图片开始浏览。鼠标悬停在这两个入口或用键盘聚焦时，轮播会暂停。滚离首屏、打开图集或切到后台时也会暂停。

笔刷绘制在 `src/intro.ts`，首页入口在 `src/tour.ts`，轮播交互与计时在 `src/slideshow.ts`，版式在 `src/tour.css`，四套模型在 `src/tour/`。Three.js 优先在独立线程使用 OffscreenCanvas 绘制。仅支持页面内 WebGL 2 的浏览器会按需载入同一套模型。载入期间或 WebGL 2 不可用时，轮播仍可通过模型预览图切换。

本地启动 Vite 后，用 `node scripts/check-tour.mjs` 验证自动计时、手动切换、跳过及备用画面。修改模型后运行 `node scripts/render-tour.mjs` 重新生成 `public/tour/`。两个脚本默认使用本机 Chrome 和 5173 端口，也可指定 `CHROME_PATH` 和 `SITE` 环境变量。

## 兼容入口与审查记录

groups.html 保留查询参数和片段并跳转到 event.html。图集和笔刷开屏各自使用独立的 dialog。

本地预览 /docs/review/ 提供七页桌面与手机截图对比，拍摄时启用了减少动态效果。docs/review/hallmark.txt 是七个页面及开屏预览地址的最终渲染检查记录，开屏本身另用浏览器验证实际停留时长和截图。独立评分未取得。




## Git repository

The repository includes source code, public assets, package locks and research notes. Local agent skills, generated builds, dependencies and visual review screenshots are excluded. Run pnpm install followed by pnpm build to reproduce the production build.

图片库与来源记录见 [WUNPARK-photo-sources.md](docs/WUNPARK-photo-sources.md)。图片元数据统一维护于 src/photos.ts。
