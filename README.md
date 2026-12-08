# 分级阴影

实时渲染美术基于摄影机距离分级构建方向光深度纹理，在相机视图比较分级过滤与几何真值。

## 运行

需要 Linux 上的 Node.js 22 或更高版本。前端使用浏览器原生 HTML、CSS、JavaScript 和 Canvas，服务端使用 Node.js 标准库。安装好运行时即可执行下列命令。

```sh
npm run build
npm start
```

在浏览器打开 `http://127.0.0.1:4137`。服务默认绑定回环地址，开发时可通过 `HOST` 和 `PORT` 环境变量调整。

## 操作

载入场景 JSON 或内置庭院。调节 PCF 过滤，切换阴影图、几何参考和分级范围，点击画幅取探针。

产物包括三种可比较的画面、每级误差统计、单像素报告和当前画面 PNG。

CPU 渲染。地面与 1 至 24 个轴对齐盒体，1 至 4 个阴影级，分辨率上限为 144 × 144。

- `GET /api/shadow-split/sample` 返回可直接编辑和重算的示例 JSON。
- `POST /api/shadow-split/evaluate` 接收 `Content-Type: application/json` 的版本 1 输入，返回领域报告。
- 请求正文最大 4 MiB。格式错误返回 400，业务输入不合法返回 422，超过正文大小返回 413。

## 采样预算诊断

在采样预算诊断中填每像素平均采样上限。可逐级查看误亮、误暗和探针可见度，推荐设置可以直接应用到画面。

`POST /api/shadow-split/sweep` 接收 `{ scene, sampleBudget }`，预算为 1 至 25 的整数，推荐核为空时 `selected` 为 `null`。

## 逐级过滤核预算

填写全幅接收面的采样数上限。逐级可选单点、3 × 3 或 5 × 5 核，预览当前选中的逐级组合。

`POST /api/shadow-split/allocation` 接收 `{ scene, maxSamples }`。复用同一几何参考和图集，组成按实际采样数和参考误差总和排列的非支配方案，在预算内选最小误差方案并渲染。无接收像素、图集覆盖不完整或最便宜的完整方案超过预算时，返回具体原因并扣留渲染。

## 验证

```sh
npm run build
npm run verify
npm run verify:http
npm run verify:depth
```

构建命令校验源码语法并加载服务，工作流命令验证内置示例和输入边界，HTTP 检查从本地服务验证页面、资源、样例、计算和错误响应。独立测试套件延后。详见 [项目规格](PROJECT_SPEC.md)。
