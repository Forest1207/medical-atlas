# 医学图谱 · Medical Atlas

[全部文章](https://forest1207.github.io/medical-atlas/) · [水通道蛋白专题](https://forest1207.github.io/medical-atlas/#series/aquaporin) · [心血管系统](https://forest1207.github.io/medical-atlas/#system/heart) · [文献库](https://forest1207.github.io/medical-atlas/#library)

[蟒蛇心脏里的两种血压](https://forest1207.github.io/medical-atlas/#system/heart/evolution)从四条压力曲线讲起。读到心室里的肌性嵴，可以转向人胚发育，追踪[室间孔留下的两条通道](https://forest1207.github.io/medical-atlas/#system/heart/development)。想沿着比较生理学读下去，还可以看看[鱼鳔里的肺表面活性蛋白](https://forest1207.github.io/medical-atlas/#system/lung/comparison)。

首页列出 52 篇文章的开头。左侧可以按器官系统筛选，手机上点左上角的菜单。文末各有两篇续读，正文中的术语通向相应条目和小节。浏览器返回时会恢复刚才在列表或文章里的位置。

## 水通道蛋白

[十篇文章](https://forest1207.github.io/medical-atlas/#series/aquaporin)从红细胞的示踪水交换写到肾脏浓缩尿液和脂肪组织释放甘油。[基因复制](https://forest1207.github.io/medical-atlas/#system/kidney/aqp-evolution)和[分族](https://forest1207.github.io/medical-atlas/#system/kidney/aqp-family)两篇可以对照原始系统树和基因排列图。[单孔净水流](https://forest1207.github.io/medical-atlas/#system/blood/aqp-flow)可改变两侧的渗透浓度差，观察通量大小与方向。[AQP2](https://forest1207.github.io/medical-atlas/#system/kidney/aqp-traffic)一篇并列呈现整段集合管的通透性与免疫金标记，区分同一条小管的连续测量和分组固定的组织切片。

## 查阅

12 个系统的条目索引共收录 156 个条目、239 条关系，另有 12 个研读专题和 6 组[跨系统共同机制](https://forest1207.github.io/medical-atlas/#subject)。[心血管条目索引](https://forest1207.github.io/medical-atlas/#system/heart/index)保留 13 篇基础资料。有小节的条目在右侧显示目录，窄屏下小节列在左侧菜单内。可以直接分享[一个小节](https://forest1207.github.io/medical-atlas/#node/heart-output/s2)。点正文中的引文序号可查阅出处和页码。

从[系统全图](https://forest1207.github.io/medical-atlas/#network)可以查看跨系统联系。从[氧输送专题](https://forest1207.github.io/medical-atlas/#topic/carry)可依次研读气血屏障、血红蛋白、氧解离曲线、动脉血氧含量与心排血量。条目中的实验、队列研究和临床试验均标明适用对象或研究条件，研究结果用于医学学习。

## 浏览与个人补充

- 用中文、英文、缩写、基因名、DOI 或 PMID 搜索。快捷键为 `Ctrl K`、`⌘ K` 或 `/`。
- 点击关联图中的节点，或在知识网络中指定两个条目。路径计算允许沿相反方向阅读已记录的关系，箭头仍表示原来的关系方向。路径本身不表示因果推断。
- 在「添加条目」中选择器官系统、学科、名称、正文及关联。可自定义学科。在条目下方补记原文页码和笔记。
- 个人条目、书签、笔记和阅读进度保存在浏览器的本地存储。不同设备、不同浏览器、线上页面和本地文件各有独立的存储。使用「我的条目」导出和合并 JSON 备份。请勿记录患者身份信息。
- 文献库汇集 209 项书目、数据库记录与阅读定位，RIS 支持单条和筛选后批量导出。选择「仅显示有公开 PDF 的资料」可以查阅 63 份原文、作者稿、药品说明书和补充材料。PDF 按原始站点链接，阅读定位采用原文件的页序。7 个结构条目可直接访问 PDB 坐标。书目可以导入 Zotero。此仓库未包含私人文库、教材或论文附件。

## 数据与图示

[perspectives.js](docs/data/perspectives.js) 保存每篇文章的稳定地址、标题、连续段落和逐段来源。[reading.js](docs/data/reading.js) 保存首页顺序、文末链接和推荐语。标题与首页首段均取自原文。形如 `#system/heart/development` 的链接打开文章，`#node/heart-septum/s1` 定位到条目小节。条目下的「相关文章」与文献库的「引用位置」来自正文实际引用。

条目与来源见 [docs/data/atlas.js](docs/data/atlas.js)。`systems` 定义器官系统、起始条目与思考题。`nodes` 保存正文、分类、别名和引用键。`edges` 用起点、关系、终点、解释和来源表示知识联系。`profiles` 按条目标识保存各节标题、段落和引用，段落用换行符分隔。`mentions` 将正文术语对应到已有条目。`paths` 定义阅读顺序。`sources` 为具体的章节、图表、数据库记录或原始研究提供定位。同一版本的不同章节可有多个定位键，在文献库按网址合并。共同机制的比较阅读见 [themes.js](docs/data/themes.js)。

[专题图表](docs/series.js)跟随文章段落显示。六幅原图保留作者的图号、颜色和比例，图下注明来源、页码与许可。图像文件位于 [assets/aquaporin](docs/assets/aquaporin/)。

- Finn 等 2014 年关于后口动物水通道演化的[图 1 与图 3](https://doi.org/10.1371/journal.pone.0113686)，[CC0](https://creativecommons.org/publicdomain/zero/1.0/)。
- Savage 等 2003 年关于大肠杆菌 AqpZ 的[图 1 与图 2](https://doi.org/10.1371/journal.pbio.0000072)，[PLOS 原文所附 CC BY 许可](https://journals.plos.org/plosbiology/article?id=10.1371/journal.pbio.0000072)。
- Gotfryd 等 2018 年关于人 AQP10 的[图 1](https://doi.org/10.1038/s41467-018-07176-z)及 Suzuki 等 2026 年关于人 AQP11 的[图 1](https://doi.org/10.1126/sciadv.aeb5769)，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。

结构视图采用 RCSB PDB 公开数据 [2HHB](https://www.rcsb.org/structure/2HHB) 和 [1HHO](https://www.rcsb.org/structure/1HHO)，按生物学组装体 1 提取 Cα 坐标、血红素中心和氧配体。1HHO 用存档的 BIOMT 矩阵重建第二对亚基。[PDB 数据使用说明](https://www.rcsb.org/pages/usage-policy)。两套晶体结构用于独立观察，结合速率和亲和力需借助功能实验测定。另提供 [4NEF](https://www.rcsb.org/structure/4NEF) 的四条链、[2WQR](https://www.rcsb.org/structure/2WQR) 与 [2Y7Q](https://www.rcsb.org/structure/2Y7Q) 的游离及受体结合态 IgE Fc、[1F88](https://www.rcsb.org/structure/1F88) 和 [3FSN](https://www.rcsb.org/structure/3FSN) 的 A 链。主链连线在缺失残基处断开。生理学计算使用可调的教学设定。

## 维护

网站为静态 HTML、CSS 和 JavaScript，无需安装前端库或配置密钥。直接打开 [docs/index.html](docs/index.html) 即可预览。GitHub Pages 使用 `main` 分支的 `/docs`。

补充公共内容时，请为每个条目、关联和来源分配稳定的标识符。条目至少有一条可追溯的关系，阅读专题的相邻步骤须有资料支持。路径、个人笔记、私人附件和身份信息不应写入公共数据。

用 Node.js 18 以上版本在仓库根目录运行 `node tests/validate.cjs` 检查首页收录、续读链接、文章及小节链接、标识符、引用、系统分类、网络连通性、研读路径及结构坐标。修改后还应在浏览器中检查桌面与手机布局、检索、跳转及计算示例。
