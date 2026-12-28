# 医学图谱 · Medical Atlas

[浏览网站](https://forest1207.github.io/medical-atlas/) · [血红蛋白](https://forest1207.github.io/medical-atlas/#node/blood-hb) · [知识网络](https://forest1207.github.io/medical-atlas/#graph/lung-exchange/blood-delivery) · [文献库](https://forest1207.github.io/medical-atlas/#library)

12 个系统的阅读页各有一个共同考察的对象，共 42 个角度。心血管系统先展开九个角度，其他系统各选三个。既可从一次观察追问它的生理意义，也可换用发育、物种比较或药理证据检验同一个解释。查阅部分保留 156 篇长短文章、239 条有向关系、12 个研读专题和 6 组[跨系统共同机制](https://forest1207.github.io/medical-atlas/#subject)。每个系统各有一道自拟思考题。

打开[心血管系统](https://forest1207.github.io/medical-atlas/#system/heart)，可以从九个角度考察心室与室间隔。沿[血流方向](https://forest1207.github.io/medical-atlas/#system/heart/flow)判断两个心室的平均流量，按[发育时期](https://forest1207.github.io/medical-atlas/#system/heart/development)追踪室间孔，再比较[不同物种的压力记录](https://forest1207.github.io/medical-atlas/#system/heart/evolution)。页顶切换角度，文中的链接指向其他讨论及其依据。

也可以跨系统阅读。例如，先确认[心室容积的变化与前向血流](https://forest1207.github.io/medical-atlas/#system/heart/measurement)的关系，再判断[组织每分钟能得到多少氧](https://forest1207.github.io/medical-atlas/#system/blood/content)。从[视网膜的电反应](https://forest1207.github.io/medical-atlas/#system/sense/recording)还能追到[视神经的传导时间](https://forest1207.github.io/medical-atlas/#system/neuro/recording)。

在[条目索引](https://forest1207.github.io/medical-atlas/#system/heart/index)中仍可按名称和学科查阅原来的 13 篇文章。进入正文后，左侧列出同一系统的其他条目，有小节的文章在右侧显示本文目录。窄屏下小节列在当前条目下方，手机上点左上角按钮即可展开。可直接分享[某一节](https://forest1207.github.io/medical-atlas/#node/heart-output/s2)的链接。点正文中的术语可转到相关条目，点引文序号可查看原文及定位。书目与个人笔记分别位于「文献库」和「我的条目」，「更多」收纳学科索引、专题和知识网络。

从[系统全图](https://forest1207.github.io/medical-atlas/#network)可以查看跨系统联系。从[氧输送专题](https://forest1207.github.io/medical-atlas/#topic/carry)可依次研读气血屏障、血红蛋白、氧解离曲线、动脉血氧含量与心排血量。条目中的实验、队列研究和临床试验均标明适用对象或研究条件，研究结果用于医学学习。

## 浏览与个人补充

- 用中文、英文、缩写、基因名、DOI 或 PMID 搜索。快捷键为 `Ctrl K`、`⌘ K` 或 `/`。
- 点击关联图中的节点，或在知识网络中指定两个条目。路径计算允许沿相反方向阅读已记录的关系，箭头仍表示原来的关系方向。路径本身不表示因果推断。
- 在「添加条目」中选择器官系统、学科、名称、正文及关联。可自定义学科。在条目下方补记原文页码和笔记。
- 个人条目、书签、笔记和阅读进度保存在浏览器的本地存储。不同设备、不同浏览器、线上页面和本地文件各有独立的存储。使用「我的条目」导出和合并 JSON 备份。请勿记录患者身份信息。
- 文献库汇集书目、数据库记录与阅读定位，RIS 支持单条和筛选后批量导出。选择「仅显示有公开 PDF 的资料」可以查阅 51 份原文、作者稿、药品说明书和补充材料。PDF 按原始站点链接，阅读定位采用原文件的页序。7 个结构条目可直接访问 PDB 坐标。书目可以导入 Zotero。此仓库未包含私人文库、教材或论文附件。

## 数据与图示

器官阅读页见 [perspectives.js](docs/data/perspectives.js)。每个系统的 `subject` 是共同考察的对象。`views` 中每个角度都有独立的问题、连续的论述和逐段来源。正文中的 `#system/heart/development` 一类链接用于带着新问题换角度，`#node/heart-septum/s1` 一类链接用于深入原文。每个角度都可由其他角度的正文进入。文章页的「文中讨论」和文献库的「引用位置」根据这些联系生成。

条目与来源见 [docs/data/atlas.js](docs/data/atlas.js)。`systems` 定义器官系统、起始条目与思考题。`nodes` 保存正文、分类、别名和引用键。`edges` 用起点、关系、终点、解释和来源表示知识联系。`profiles` 按条目标识保存各节标题、段落和引用，段落用换行符分隔。`mentions` 将正文术语对应到已有条目。`paths` 定义阅读顺序。`sources` 为具体的章节、图表、数据库记录或原始研究提供定位。同一版本的不同章节可有多个定位键，在文献库按网址合并。共同机制的比较阅读见 [themes.js](docs/data/themes.js)。

结构视图采用 RCSB PDB 公开数据 [2HHB](https://www.rcsb.org/structure/2HHB) 和 [1HHO](https://www.rcsb.org/structure/1HHO)，按生物学组装体 1 提取 Cα 坐标、血红素中心和氧配体。1HHO 用存档的 BIOMT 矩阵重建第二对亚基。[PDB 数据使用说明](https://www.rcsb.org/pages/usage-policy)。两套晶体结构用于独立观察，结合速率和亲和力需借助功能实验测定。另提供 [4NEF](https://www.rcsb.org/structure/4NEF) 的四条链、[2WQR](https://www.rcsb.org/structure/2WQR) 与 [2Y7Q](https://www.rcsb.org/structure/2Y7Q) 的游离及受体结合态 IgE Fc、[1F88](https://www.rcsb.org/structure/1F88) 和 [3FSN](https://www.rcsb.org/structure/3FSN) 的 A 链。主链连线在缺失残基处断开。生理学计算使用可调的教学设定。

## 维护

网站为静态 HTML、CSS 和 JavaScript，无需安装前端库或配置密钥。直接打开 [docs/index.html](docs/index.html) 即可预览。GitHub Pages 使用 `main` 分支的 `/docs`。

补充公共内容时，请为每个条目、关联和来源分配稳定的标识符。条目至少有一条可追溯的关系，阅读专题的相邻步骤须有资料支持。路径、个人笔记、私人附件和身份信息不应写入公共数据。

用 Node.js 18 以上版本在仓库根目录运行 `node tests/validate.cjs` 检查不同角度之间的衔接、文章及小节链接、标识符、引用、系统分类、网络连通性、研读路径及结构坐标。修改后还应在浏览器中检查桌面与手机布局、检索、跳转及计算示例。
