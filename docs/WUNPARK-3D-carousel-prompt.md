# 任务：在目标网站中实现 WUNPARK 风格的四场景 3D 轮播

你是负责交付代码的前端工程师。读完本文件后直接实现功能。用户提供的目标项目、品牌和内容优先。用户只给出本文件时，按下文默认数据交付一个独立可运行的 WUNPARK 英文首页首屏。无需访问原仓库、外部设计稿或模型文件。

## 输出约定

- 能编辑项目时，先定位首页、既有轮播、字体、导航和路由，直接修改文件，保留无关区域。完成后简述改动、运行结果及未验证项。
- 只能回复文本时，按文件路径输出完整源码，包含依赖和启动命令。禁止只输出方案、教程、伪代码、占位函数或省略其余三个场景。
- 沿用目标项目的技术栈。空项目使用 Vite + TypeScript + Three.js 0.180.0，开发依赖含匹配版本的 @types/three。不要引入物理引擎、动画库或外部 3D 资产。使用程序化几何体、Canvas 纹理和 CSS。
- 仅替换导航下方的首屏照片轮播。四区是常驻首页内容，页面可随时滚动。保留已有开屏及导航。不要新增全屏开场、连续飞行镜头、星空背景或小游戏。
- 用户要求换主题时，替换区名、器械、局部动作、配色和链接，保留以下调度、取景和转场机制。

## 画面目标

设计一个明亮、有速度感的室内运动乐园展台。每次只显示一个独立的微缩场景。让人能一眼辨认器械，能看到平台正面、侧面和顶部。模型是有厚度、有灯光、有局部动作的立体物件。切换时用带品牌标记的斜向色带遮住切点。

桌面优先。首屏从上到下分两行，第一行是左侧文案和右侧模型，第二行是控制栏。文字、按钮和进度条使用原生 DOM，3D 使用透明画布。不要把文案绘入 WebGL。

- 左列约占展台 40%。依次放地点、两行大写粗斜标题、两行简短说明、Explore zone 和 View gallery。标题用 Barlow Condensed 800 或窄体粗黑字，左倾斜变换 skewX(-8deg)，行高 0.83，字距 -0.04em，末尾加白色句点。正文用 Manrope 或同类无衬线字体。地点前加三道短斜杠。
- 右侧模型中心约在展台宽度的 69%，占可用高度的约 90%。画布不接收指针。背景由区域底色和位于 68% 38% 的径向高光叠加，配极淡的跑道弧线、网点。场景周围不要加矩形卡片或边框。
- 左下为圆形暂停键、四段可点击进度条和 01 / 04。它们的左缘与上方文案、下方正文对齐。右下放圆形上一区按钮及深色胶囊 Next zone，右缘对齐导航最右侧按钮。不要让进度变化推动按钮的位置。
- 默认尺寸如下。若已有正文和导航边距，直接复用项目变量。标题过长时单独缩小，不挤压模型。

```css
.tour {
  --edge: clamp(24px, 2.5vw, 48px);
  --pad: max(5.5vw, (100vw - 1480px)/2);
  box-sizing: border-box;
  position: relative; isolation: isolate; overflow: clip;
  display: grid; grid-template-rows: minmax(0,1fr) auto;
  height: clamp(455px, calc(100svh - 116px - 2.66vw), 960px);
  padding: clamp(20px,3.2svh,42px) var(--edge);
  color: #111c2d;
  background: radial-gradient(ellipse at 68% 38%,var(--shine),transparent 66%),var(--stop);
}
.tour-stage {position:relative;display:flex;align-items:center;min-height:0}
.tour-copy {position:relative;z-index:1;width:40%;margin-left:calc(var(--pad) - var(--edge))}
.tour-art {position:absolute;inset:-3% -3% -3% 33%;pointer-events:none}
.tour-art canvas,.tour-art img {position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
.tour-controls {display:flex;align-items:center;gap:16px;padding-left:calc(var(--pad) - var(--edge))}
.tour-count {margin-right:auto;font-variant-numeric:tabular-nums}
.tour-wipe {
  position:absolute;z-index:5;pointer-events:none;inset:0 min(-25%,-15svh);
  background:#111c2d;border-inline:4vw solid #ff571e;
  box-shadow:0 0 0 2.4vw #ffe549,0 0 0 5vw #111c2d;
  transform:translateX(110%) skewX(-12deg);
}
```

## 四区数据及建模约束

以下数组是唯一的顺序来源。每项的 title 分两行显示，paint 为底色与高光，eye 为相机观察方向，size 为标题字号。photo 只适用于原站图库。内部索引从 0 开始，显示编号和详情锚点从 1 开始。

```ts
const zones = [
  {id:'rift', title:['Time','Rift'], paint:['#77dedb','#d2fcf5'],
   eye:[.34,.35,1], size:'min(11.4vw,17svh,190px)', photo:17,
   text:'Pick a VR bike or slip into a racing simulator beneath the spinning gears.'},
  {id:'adventure', title:['Interstellar','Adventure'], paint:['#ffb42d','#fff1a1'],
   eye:[.48,.52,1], size:'min(6.7vw,12.4svh,112px)', photo:22,
   text:'Race down the slide matrix or ride a bike around a full 360° loop.'},
  {id:'detective', title:['Detective','Base'], paint:['#a5a1ef','#e0ddff'],
   eye:[-.34,.385,1], size:'min(8.1vw,14svh,134px)', photo:18,
   text:'Follow the clues across the tower, the swinging steps and the high ropes.'},
  {id:'ark', title:['Noah’s','Ark'], paint:['#ff8463','#ffddbb'],
   eye:[.36,.47,1], size:'min(10.5vw,16svh,174px)', photo:2,
   text:'Meet back at the lounge for bowling, karaoke and a round of drinks.'}
] as const
```

有原站路由时使用 /worlds.html#zone-N，图库从本区 photo 打开。独立项目无详情页时实现对应区域的可展开详情。没有实拍时，将图库入口改为 View model，打开当前模型的大图或放大视图。所有按钮都必须有可见效果，不引用不存在的资源。

### 共用建模方法

使用右手坐标系，Y 朝上，+Z 朝观众。建议平台宽 14、深 10，中心在原点，顶面 y=0。各模型按同一比例制作，边角用 RoundedBoxGeometry 倒圆。平台以深蓝厚底、彩色细边、橡胶地板三层叠放，正面加浅色品牌字。用圆柱、管线、桁架、灯条和标牌提供尺度感。标牌用 CanvasTexture。金属粗糙度约 0.29，普通烤漆约 0.37，橡胶约 0.8。用暖色主方向光、冷色轮廓光、半球补光和柔和落地阴影。

每个模型工厂返回 {root: THREE.Group, animate(t: number): void}，t 是区内展示秒数。把运动件挂到位于真实轴心的子 Group 上。用时间直接计算绝对姿态，禁止每帧累加固定角度。每区至少实现以下主体与动作。

1. **Time Rift**：中央圆形灯光底座上放白色圆头机器人，深色面罩、青色发光眼和橙色耳罩。左侧并排赛车驾驶舱，右侧 VR 单车和屏幕，背部支撑顶部大齿轮。机器人头部 rotation.y = .18*sin(1.4*t)，rotation.z = .07*cos(1.4*t)，顶部齿轮 rotation.y = -.38*t。
2. **Interstellar Adventure**：左后高台连接前方三到四道深色波浪滑梯。沿相同曲线采样左右边界生成带宽度的滑道网格，两侧用 TubeGeometry 做亮色护边。右后布置彩色岩点和桁架，右前布置大圆环、自行车和支座。单车子组相对圆心向下偏移，父组 rotation.z = .55*sin(1.6*t+.84)。圆环和支座保持固定。
3. **Detective Base**：左右双塔通过悬索与独立木踏板连接，上方放滑索小车，正面加圆形仪表。第 i 块踏板 rotation.x = .043*sin(2.14*t+i*.82)，小车 position.x = 2.91*sin(1.175*t-.84)，仪表指针 rotation.z = -.71-.35*sin(2.65*t)。
4. **Noah’s Ark**：木纹球道与沟槽从前向后延伸，末端十只带红颈圈的白色球瓶按 1、2、3、4 排列。侧边有点唱机、发光音量柱、圆桌和高脚凳。球从近端滚向球瓶，滚动角取路程除以半径。撞击后按距离错开倒瓶时间，让球瓶绕底部倾倒。用五秒内可重放的时间轴，进区时复位。音量柱按 sin(5*t+i*.7) 错相伸缩。

## 相机、动画和状态机

使用一台 PerspectiveCamera、一个 WebGLRenderer、一个场景容器 showpiece。只把当前区的 root 挂入容器，其他区缓存。相机先看向 (0,3,0)，位置取该点加归一化 eye 乘 37。切区和尺寸变化时恢复基础姿态、更新矩阵，将模型包围盒角点变换到相机空间。按 x/-z、y/-z 求投影范围，用 max(投影宽/画布宽高比, 投影高)*.532 作半视场正切值，通过 setViewOffset 或相机目标校正中心。运动期间保持相机构图固定。

使用唯一的 requestAnimationFrame 时钟。以下是可改写的核心 TypeScript。自行实现 render、ready、syncUI、setBar、setWipe 和调度器。render 接受区域索引、区内秒数、带符号的转动强度。ready(i) 只在该区模型或对应静帧可见时为真。

```ts
const hold = 5000, duration = 820
let index = 0, elapsed = 0, paused = false
let step: {target:number, sign:number, ms:number, wait:number} | undefined

function move(delta:number) {
  const n = zones.length
  const target = ((index + delta) % n + n) % n
  if (step || target === index) return
  step = {target, sign:Math.sign(delta), ms:0, wait:0}
  // 手动切换时即使暂停，也要唤醒帧调度器
}

function advance(dt:number) {
  const s = step
  if (!s) {
    if (paused || !ready(index)) return
    elapsed = Math.min(hold, elapsed + dt)
    setBar(index, elapsed / hold)
    render(index, elapsed / 1000, 0)
    if (elapsed === hold) move(1)
    return
  }

  if (index === s.target && !ready(index) && s.wait < 1100) {
    s.wait += dt
    return
  }
  const limit = index === s.target ? duration : duration / 2
  s.ms = Math.min(limit, s.ms + dt)
  const p = s.ms / duration
  const covered = p >= .5
  const amount = 2 * (covered ? 1-p : p)
  const dir = (covered ? 1 : -1) * s.sign
  const shift = -dir * 102 * (1-amount) ** 1.45
  setWipe(shift)
  if (covered && index !== s.target) {
    index = s.target
    elapsed = 0
    syncUI(index)
  }
  render(index, elapsed / 1000, dir * Math.sin(amount*Math.PI/2) ** 1.35)
  if (p === 1) step = undefined
}
```

落实以下行为，不要漏掉代码块外的部分。

- 初始化时先 syncUI(0) 和 render(0,0,0)，再开启计时。用相邻帧时间戳相减得 dt，单位毫秒。停留 5 秒后用 820ms 斜切。前半段强制落在 410ms，即使掉帧也要先盖满。等待目标画面时保持遮罩居中。正常完整一轮约 23.28 秒。
- setWipe 将遮罩 transform 设为 translate3d(shift%,0,0) skewX(-12deg)。中央放一个橙色 W 和三条速度线，反方向切换时镜像速度线。遮罩只覆盖轮播。render 中让绘图层水平移动 turn*6%，showpiece.rotation.y = turn*.48，showpiece.scale.setScalar(1-Math.abs(turn)*.16)。调用当前模型 animate(t) 后绘制。每帧禁止重建模型或材质。
- syncUI 在遮挡中点一次性切换内容、底色、链接、图库、计数和 aria-current。标题与说明从下方 20px 淡入，时长 460ms。已完成的进度段填满，未到达的清空，当前段用 scaleX 和左侧变换原点。
- 自动、前后按钮、方向键、分段按钮、点击模型统一调用 move。分段按钮传入目标索引减当前索引。点击链接、选中文字和操作图库不能误切区。手动暂停后仍允许切换，切完保持暂停。
- 页面隐藏、轮播离开视口或图库打开时停止帧调度，恢复时重置上一帧时间戳。鼠标悬停或键盘聚焦区域操作入口时冻结自动推进，离开后恢复。用户显式暂停状态独立保存。减少动态效果模式默认暂停，手动切换直接换区并 render，不播放遮罩。
- 首选 Worker + OffscreenCanvas，消息只传 {zone,seconds,turn,width,height,density}，初始化另传画布。最多一帧在途，收到确认后只补画最新状态。Worker 不可用时使用页面内 WebGL 2；必要时同帧复制到可见 2D Canvas。上下文不可用时显示本区静帧，保留导航。缺少静帧资产时用本地内联 SVG 绘制四张有辨识度的器械备用图。不得用备用图冒充正常 3D 效果。
- 用 ResizeObserver 处理尺寸变化，像素比为 min(2,devicePixelRatio,sqrt(pixelBudget/(width*height)))，Worker 预算 175 万，主线程 120 万。缓存共享材质和几何体。卸载时取消动画、断开观察器、释放 GPU 资源并终止 Worker。

## 交付前自检

以目标项目可用工具为准。确认四个场景均有独立模型和局部动作，首尾双向循环，低帧率下遮罩中点不跳过，暂停恢复不跨区，快速连点不重叠，画布加载失败仍能操作。检查窄笔记本窗口与宽屏上最长标题不遮挡模型，右侧按钮和下方内容没有被挤出。能运行构建时修复本次引入的错误。未经实际运行的项目明确标记为未验证。

现在按本文件直接交付实现。不要复述本文件，不要要求用户另行提供原 WUNPARK 源码或逐阶段确认。
