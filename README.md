# WONPARK Shanghai

英文多页网站使用 TypeScript 和 Vite。安装依赖用 `pnpm install`，开发用 `pnpm dev`，生成七个页面及两个兼容跳转入口用 `pnpm build`。发布到站点根目录时使用整个 dist 目录。

| 页面 | 文件 |
|---|---|
| 首页 | index.html |
| Explore 主题区与项目筛选 | worlds.html |
| Contact 地址与问路 | contact.html |
| Event 活动 | event.html |
| 娱乐 | lounge.html |
| 品牌 | about.html |
| 到访 | visit.html |

Explore 支持 #zone-1 至 #zone-4。共享导航、画廊、筛选和计数在 src/main.ts，首页幻灯片在 src/slideshow.ts，视觉和动画在 src/style.css。

## 内容来源

- [ESAC 场馆设计案例](https://www.esacart.com/wunpark-shanghai-sports-entertainment-center-design.html) 提供 0–5.webp、四区故事、三层空间及项目设计参数。图集中的设计效果图与现场可能有差异。
- [上海虹口区开业报道](https://www.shhk.gov.cn/slh/038001/20260330/547bdf3c-65e2-4e9c-bc05-657b2623f271.html) 提供 6–11.webp，依次为摩托、滑梯、赛车、入口、餐饮及装置实拍。采用原文第 1、2、3、4、8、9 张图片。

上线前确认照片使用授权、品牌拼写（素材为 WUNPARK）、正式标志、实际开放项目、团体服务和票务渠道。设计页面给出的面积为 5000 多平方米，开业报道为 4000 平方米，本站暂未采用该数字。

## Contact 与旧链接

- [上海市英文官网](https://english.shanghai.gov.cn/en-ShoppingCenters/20260826/3752b36cac5e48f7ba78b88b6d060a65.html) 和虹口区报道用于核对地址及楼层。
- [高德太阳宫商场条目](https://www.amap.com/place/B0GU3UK6MZ) 提供临平路站 1 号口及商场问路号码。尚未核实场馆直线或邮箱。
- attractions.html 保留旧网址并将查询参数和分区片段传给 worlds.html。项目文案位于 src/main.ts。

## 首页开屏与第一轮审查

groups.html 保留查询参数和片段并跳转到 event.html。开屏使用 src/intro.ts 中绘制的 VR 头显、保龄球和方向盘涂鸦，时长约 2.15 秒，在当前标签页首次进入首页时播放，使用 sessionStorage 记录。访问 /?intro=1 可重播，Skip intro 或 Escape 可跳过。系统启用减少动态效果时不播放。图集和开屏各自使用独立的 dialog。

本地预览 /docs/review/ 提供七页桌面与手机截图对比，拍摄时启用了减少动态效果。docs/review/hallmark.txt 是七个页面及开屏预览地址的最终渲染检查记录，开屏本身另用浏览器验证实际停留时长和截图。独立评分未取得。




## Git repository

The repository includes source code, public assets, package locks and research notes. Local agent skills, generated builds, dependencies and visual review screenshots are excluded. Run pnpm install followed by pnpm build to reproduce the production build.
