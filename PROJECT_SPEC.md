# 分级阴影项目规格

实时渲染美术基于摄影机距离分级构建方向光深度纹理，在相机视图比较分级过滤与几何真值。 同一地面点跨级后分辨率改变；接收点取样深度与几何可见性可能分歧。

载入场景 JSON 或内置庭院。调节 PCF 过滤，切换阴影图、几何参考和分级范围，点击画幅取探针。 CPU 渲染。地面与 1 至 24 个轴对齐盒体，1 至 4 个阴影级，分辨率上限为 144 × 144。

## 接口与职责

- `runtime.js` 定义产品 API 路径和端口。`server/` 管理请求边界、静态资源和 JSON 响应。
- `domain/evaluate.js` 组装业务结果，领域模块各自负责状态、信号、几何或图像运算。
- `web/` 管理输入、交互、Canvas 和文件输出。每次计算使用提交时的输入，页面忽略已被新请求替代的旧结果。
- `tools/` 校验构建，并从计算入口和 HTTP 入口运行内置样例。

生产接口为 `GET /api/shadow-split/sample` 和 `POST /api/shadow-split/evaluate`。三种可比较的画面、每级误差统计、单像素报告和当前画面 PNG。

## 采样预算诊断

`POST /api/shadow-split/sweep` 接收 `{ scene, sampleBudget }`，预算为 1 至 25 的整数，推荐核为空时 `selected` 为 `null`。

同一画面上比较三种过滤核，在完整参考覆盖和采样预算内按误差推荐。 拿覆盖范围不同的误差直接排序会推荐缺失数据的设置。

验证命令为 `npm run verify:http`。

## 可观察工作流

| 工作流 | 成功结果 | 可见失败判据 | 校验 ID |
| --- | --- | --- | --- |
| 相机深度分级 | 各级输出深度范围、命中像素及遮挡纹素 | 层次范围错序会造成级间空洞 | `cascades` |
| 比较栅格输出 | 近似和参考均输出 RGB，级别图每像素一个编号 | 尺寸错配会使比较视图坐标失真 | `rasters` |
| 过滤邻域 | 单点和 3 × 3 的样本数与可见度不同 | 邻域数与过滤阶不符会模糊错误区域 | `pcf` |
| 参考可见性 | 改变过滤和偏置不改变几何参考图 | 参考误用缓存会掩盖近似误差 | `reference` |
| 深度比较偏置 | 增大偏置可改变部分阴影可见度 | 偏置单位错误会夸大阴影位移 | `bias` |
| 逐像素诊断 | 命中地面点时报告深度、级别、近似和参考 | 像素坐标错位会将探针归到不同几何 | `probe` |
| 误差统计 | 近似图与参考图分歧按级归集 | 将背光或未比较点混入分母会压低误差 | `mismatch` |
| 场景变化 | 移除部分盒体改变参考图，空场景被拒绝 | 遗漏场景配置会使参考图使用过期遮挡物 | `scene_bounds` |
| 光域精度 | 增加纹理宽度后各级纹素变细 | 分辨率未传播到光域时误差与设置脱钩 | `spacing` |
| 场景参数拒绝 | 拒绝未排序的分级切点及越界探针 | 越界探针会显示不可追溯的诊断位置 | `invalid_input` |

各检查可单独运行，例如 `node tools/workflows.js cascades`，也可通过 `npm run verify` 执行全组。HTTP 检查和构建分别运行 `npm run verify:http` 与 `npm run build`。独立测试套件延后。

## 领域锚点

- `domain/frustum.js` 通过 `frustum` 支撑 cascades。
- `domain/cascade.js` 通过 `cascade` 支撑 cascades、spacing。
- `domain/atlas.js` 通过 `atlas` 支撑 cascades、spacing。
- `domain/pixel.js` 通过 `pixel` 支撑 cascades、rasters、pcf、reference、bias、probe、mismatch。
- `domain/raster.js` 通过 `raster` 支撑 rasters、pcf、probe、mismatch。
- `domain/shade.js` 通过 `shade, encode` 支撑 rasters、reference。
- `domain/depth-map.js` 通过 `depthMap` 支撑 pcf、spacing。
- `domain/filter.js` 通过 `filter` 支撑 pcf、bias。
- `domain/receiver.js` 通过 `receiver` 支撑 reference、probe。
- `domain/reference.js` 通过 `reference` 支撑 reference、mismatch、scene_bounds。
- `domain/light-space.js` 通过 `lightSpace` 支撑 bias。
- `domain/pixel-ray.js` 通过 `pixelRay` 支撑 probe。
- `domain/config.js` 通过 `config` 支撑 scene_bounds、invalid_input。
- `domain/box-hit.js` 通过 `boxHit` 支撑 scene_bounds。
- `domain/camera.js` 通过 `camera` 支撑 invalid_input。
- `domain/evaluate.js` 通过 `evaluate` 支撑 invalid_input。

## 逐级过滤核预算

填写全幅接收面的采样数上限。逐级可选单点、3 × 3 或 5 × 5 核，预览当前选中的逐级组合。

`POST /api/shadow-split/allocation` 接收 `{ scene, maxSamples }`。复用同一几何参考和图集，组成按实际采样数和参考误差总和排列的非支配方案，在预算内选最小误差方案并渲染。无接收像素、图集覆盖不完整或最便宜的完整方案超过预算时，返回具体原因并扣留渲染。

- `domain/cascade-plan.js` 建立共享参考和图集，选取预算内组合并渲染实际探针。
- `domain/cascade-frontier.js` 合成各级过滤核成本和误差，删除被支配的组合。

- 每级采样花费和误差可相加，逐级组合保留非支配前沿。
- 选中半径按各级应用到参考对照画面与世界点探针，保持实际采样数可核对。

运行 `npm run verify:depth` 通过 HTTP 检验本节规则和边界。
